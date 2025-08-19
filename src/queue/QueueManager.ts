import { Queue, Worker, Job, QueueOptions, WorkerOptions } from 'bullmq';
import { redis } from '@/config/redis';
import { QueueJob, QueueJobResult } from '@/types';
import { logger } from '@/utils/logger';

export interface JobProcessor {
  name: string;
  processor: (job: Job) => Promise<QueueJobResult>;
  concurrency?: number;
}

export class QueueManager {
  private static instance: QueueManager;
  private queues: Map<string, Queue> = new Map();
  private workers: Map<string, Worker> = new Map();
  private processors: Map<string, JobProcessor> = new Map();

  private constructor() {}

  public static getInstance(): QueueManager {
    if (!QueueManager.instance) {
      QueueManager.instance = new QueueManager();
    }
    return QueueManager.instance;
  }

  public createQueue(
    name: string,
    options: QueueOptions = {}
  ): Queue {
    if (this.queues.has(name)) {
      return this.queues.get(name)!;
    }

    const queue = new Queue(name, {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
      ...options,
    });

    this.queues.set(name, queue);
    logger.info(`Queue created: ${name}`);
    return queue;
  }

  public getQueue(name: string): Queue | undefined {
    return this.queues.get(name);
  }

  public async addJob(
    queueName: string,
    jobData: QueueJob,
    options: any = {}
  ): Promise<Job> {
    const queue = this.getQueue(queueName);
    if (!queue) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const job = await queue.add(jobData.name, jobData.data, {
      priority: jobData.priority || 0,
      delay: jobData.delay || 0,
      attempts: jobData.maxAttempts || 3,
      ...options,
    });

    logger.info(`Job added to queue ${queueName}: ${job.id}`);
    return job;
  }

  public registerProcessor(processor: JobProcessor): void {
    this.processors.set(processor.name, processor);
    this.createWorker(processor);
  }

  private createWorker(processor: JobProcessor): void {
    const queue = this.getQueue(processor.name);
    if (!queue) {
      throw new Error(`Queue ${processor.name} not found`);
    }

    const workerOptions: WorkerOptions = {
      connection: redis,
      concurrency: processor.concurrency || 1,
    };

    const worker = new Worker(
      processor.name,
      async (job: Job) => {
        try {
          logger.info(`Processing job ${job.id} in queue ${processor.name}`);
          const result = await processor.processor(job);
          
          if (!result.success) {
            throw new Error(result.error || 'Job processing failed');
          }
          
          return result.data;
        } catch (error) {
          logger.error(`Job ${job.id} failed:`, error);
          throw error;
        }
      },
      workerOptions
    );

    worker.on('completed', (job: Job) => {
      logger.info(`Job ${job.id} completed successfully`);
    });

    worker.on('failed', (job: Job, err: Error) => {
      logger.error(`Job ${job?.id} failed:`, err);
    });

    worker.on('error', (err: Error) => {
      logger.error(`Worker error in ${processor.name}:`, err);
    });

    this.workers.set(processor.name, worker);
    logger.info(`Worker created for queue: ${processor.name}`);
  }

  public async getJob(queueName: string, jobId: string): Promise<Job | null> {
    const queue = this.getQueue(queueName);
    if (!queue) {
      return null;
    }

    return await queue.getJob(jobId);
  }

  public async getJobs(
    queueName: string,
    status: string = 'waiting',
    start: number = 0,
    end: number = 100
  ): Promise<Job[]> {
    const queue = this.getQueue(queueName);
    if (!queue) {
      return [];
    }

    return await queue.getJobs([status], start, end);
  }

  public async removeJob(queueName: string, jobId: string): Promise<void> {
    const queue = this.getQueue(queueName);
    if (!queue) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const job = await queue.getJob(jobId);
    if (job) {
      await job.remove();
      logger.info(`Job ${jobId} removed from queue ${queueName}`);
    }
  }

  public async pauseQueue(queueName: string): Promise<void> {
    const queue = this.getQueue(queueName);
    if (!queue) {
      throw new Error(`Queue ${queueName} not found`);
    }

    await queue.pause();
    logger.info(`Queue ${queueName} paused`);
  }

  public async resumeQueue(queueName: string): Promise<void> {
    const queue = this.getQueue(queueName);
    if (!queue) {
      throw new Error(`Queue ${queueName} not found`);
    }

    await queue.resume();
    logger.info(`Queue ${queueName} resumed`);
  }

  public async cleanQueue(
    queueName: string,
    grace: number = 1000 * 60 * 60 * 24 // 24 hours
  ): Promise<void> {
    const queue = this.getQueue(queueName);
    if (!queue) {
      throw new Error(`Queue ${queueName} not found`);
    }

    await queue.clean(grace, 'completed');
    await queue.clean(grace, 'failed');
    logger.info(`Queue ${queueName} cleaned`);
  }

  public async getQueueStats(queueName: string): Promise<any> {
    const queue = this.getQueue(queueName);
    if (!queue) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const [waiting, active, completed, failed] = await Promise.all([
      queue.getWaiting(),
      queue.getActive(),
      queue.getCompleted(),
      queue.getFailed(),
    ]);

    return {
      name: queueName,
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
    };
  }

  public async close(): Promise<void> {
    // Close all workers
    for (const [name, worker] of this.workers) {
      await worker.close();
      logger.info(`Worker closed: ${name}`);
    }

    // Close all queues
    for (const [name, queue] of this.queues) {
      await queue.close();
      logger.info(`Queue closed: ${name}`);
    }

    this.workers.clear();
    this.queues.clear();
    this.processors.clear();
  }

  public getRegisteredProcessors(): string[] {
    return Array.from(this.processors.keys());
  }

  public getActiveQueues(): string[] {
    return Array.from(this.queues.keys());
  }
}

export const queueManager = QueueManager.getInstance();

