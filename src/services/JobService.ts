import { BaseService } from '@/core/BaseService';
import { JobRepository } from '@/repositories/JobRepository';
import { queueManager } from '@/queue/QueueManager';
import { CreateJobDto, UpdateJobDto } from '@/types';

export class JobService extends BaseService {
  private jobRepository: JobRepository;

  constructor() {
    super();
    this.jobRepository = new JobRepository();
  }

  public async getJobs(options: any): Promise<ServiceResponse<{ jobs: any[]; meta: any }>> {
    return this.handleAsync(async () => {
      const result = await this.jobRepository.findManyWithPagination({}, options);
      return {
        jobs: result.data,
        meta: result.meta,
      };
    }, 'Failed to get jobs');
  }

  public async searchJobs(searchTerm: string, options: any): Promise<ServiceResponse<any[]>> {
    return this.handleAsync(async () => {
      return await this.jobRepository.searchJobs(searchTerm, options);
    }, 'Failed to search jobs');
  }

  public async getJobById(id: string): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const job = await this.jobRepository.findById(id);
      if (!job) {
        throw new Error('Job not found');
      }
      return job;
    }, 'Failed to get job');
  }

  public async createJob(jobData: CreateJobDto): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const job = await this.jobRepository.create(jobData);
      
      // Add job to queue
      await queueManager.addJob(jobData.name, {
        id: job.id,
        name: job.name,
        data: jobData.data,
        priority: jobData.priority || 0,
        maxAttempts: jobData.maxAttempts || 3,
      });

      return job;
    }, 'Failed to create job');
  }

  public async updateJob(id: string, updateData: UpdateJobDto): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      return await this.jobRepository.update(id, updateData);
    }, 'Failed to update job');
  }

  public async deleteJob(id: string): Promise<ServiceResponse<void>> {
    return this.handleAsync(async () => {
      await this.jobRepository.delete(id);
    }, 'Failed to delete job');
  }

  public async retryJob(id: string): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const job = await this.jobRepository.findById(id);
      if (!job) {
        throw new Error('Job not found');
      }

      // Reset job status and add to queue
      const updatedJob = await this.jobRepository.update(id, {
        status: 'PENDING',
        attempts: 0,
        error: null,
      });

      await queueManager.addJob(job.name, {
        id: job.id,
        name: job.name,
        data: job.data,
        priority: job.priority,
        maxAttempts: job.maxAttempts,
      });

      return updatedJob;
    }, 'Failed to retry job');
  }

  public async cancelJob(id: string): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      return await this.jobRepository.update(id, { status: 'CANCELLED' });
    }, 'Failed to cancel job');
  }

  public async pauseJob(id: string): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      return await this.jobRepository.update(id, { status: 'CANCELLED' });
    }, 'Failed to pause job');
  }

  public async resumeJob(id: string): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const job = await this.jobRepository.findById(id);
      if (!job) {
        throw new Error('Job not found');
      }

      const updatedJob = await this.jobRepository.update(id, { status: 'PENDING' });

      // Re-add to queue
      await queueManager.addJob(job.name, {
        id: job.id,
        name: job.name,
        data: job.data,
        priority: job.priority,
        maxAttempts: job.maxAttempts,
      });

      return updatedJob;
    }, 'Failed to resume job');
  }

  public async getQueueStats(): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const queues = ['email', 'notification', 'data-processing', 'cleanup'];
      const stats = [];

      for (const queueName of queues) {
        try {
          const queueStats = await queueManager.getQueueStats(queueName);
          stats.push(queueStats);
        } catch (error) {
          stats.push({ name: queueName, error: 'Failed to get stats' });
        }
      }

      return stats;
    }, 'Failed to get queue stats');
  }

  public async cleanQueues(): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const queues = ['email', 'notification', 'data-processing', 'cleanup'];
      const results = [];

      for (const queueName of queues) {
        try {
          await queueManager.cleanQueue(queueName);
          results.push({ queue: queueName, status: 'cleaned' });
        } catch (error) {
          results.push({ queue: queueName, status: 'failed', error: error.message });
        }
      }

      return results;
    }, 'Failed to clean queues');
  }

  public async pauseQueues(): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const queues = ['email', 'notification', 'data-processing', 'cleanup'];
      const results = [];

      for (const queueName of queues) {
        try {
          await queueManager.pauseQueue(queueName);
          results.push({ queue: queueName, status: 'paused' });
        } catch (error) {
          results.push({ queue: queueName, status: 'failed', error: error.message });
        }
      }

      return results;
    }, 'Failed to pause queues');
  }

  public async resumeQueues(): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const queues = ['email', 'notification', 'data-processing', 'cleanup'];
      const results = [];

      for (const queueName of queues) {
        try {
          await queueManager.resumeQueue(queueName);
          results.push({ queue: queueName, status: 'resumed' });
        } catch (error) {
          results.push({ queue: queueName, status: 'failed', error: error.message });
        }
      }

      return results;
    }, 'Failed to resume queues');
  }

  public async bulkRetryJobs(jobIds: string[]): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const results = [];

      for (const jobId of jobIds) {
        try {
          await this.retryJob(jobId);
          results.push({ jobId, status: 'retried' });
        } catch (error) {
          results.push({ jobId, status: 'failed', error: error.message });
        }
      }

      return results;
    }, 'Failed to retry jobs');
  }

  public async bulkCancelJobs(jobIds: string[]): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const results = [];

      for (const jobId of jobIds) {
        try {
          await this.cancelJob(jobId);
          results.push({ jobId, status: 'cancelled' });
        } catch (error) {
          results.push({ jobId, status: 'failed', error: error.message });
        }
      }

      return results;
    }, 'Failed to cancel jobs');
  }

  public async bulkDeleteJobs(jobIds: string[]): Promise<ServiceResponse<any>> {
    return this.handleAsync(async () => {
      const results = [];

      for (const jobId of jobIds) {
        try {
          await this.deleteJob(jobId);
          results.push({ jobId, status: 'deleted' });
        } catch (error) {
          results.push({ jobId, status: 'failed', error: error.message });
        }
      }

      return results;
    }, 'Failed to delete jobs');
  }
}

