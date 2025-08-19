import dotenv from 'dotenv';
import { QueueManager } from '@/queue/QueueManager';
import { connectDatabase, disconnectDatabase } from '@/config/database';
import { connectRedis, disconnectRedis } from '@/config/redis';
import { logger } from '@/utils/logger';
import { Job } from 'bullmq';

// Load environment variables
dotenv.config();

class QueueWorker {
  private queueManager: QueueManager;

  constructor() {
    this.queueManager = QueueManager.getInstance();
  }

  public async start(): Promise<void> {
    try {
      // Connect to database
      await connectDatabase();
      logger.info('✅ Database connected');

      // Connect to Redis
      await connectRedis();
      logger.info('✅ Redis connected');

      // Create queues
      this.createQueues();

      // Register job processors
      this.registerProcessors();

      logger.info('🚀 Queue worker started');
      logger.info(`📊 Registered processors: ${this.queueManager.getRegisteredProcessors().join(', ')}`);

      // Graceful shutdown handling
      this.setupGracefulShutdown();

    } catch (error) {
      logger.error('❌ Failed to start queue worker:', error);
      process.exit(1);
    }
  }

  private createQueues(): void {
    // Create default queues
    this.queueManager.createQueue('email');
    this.queueManager.createQueue('notification');
    this.queueManager.createQueue('data-processing');
    this.queueManager.createQueue('cleanup');

    logger.info('✅ Queues created');
  }

  private registerProcessors(): void {
    // Email processor
    this.queueManager.registerProcessor({
      name: 'email',
      processor: this.processEmailJob.bind(this),
      concurrency: 5,
    });

    // Notification processor
    this.queueManager.registerProcessor({
      name: 'notification',
      processor: this.processNotificationJob.bind(this),
      concurrency: 10,
    });

    // Data processing processor
    this.queueManager.registerProcessor({
      name: 'data-processing',
      processor: this.processDataJob.bind(this),
      concurrency: 3,
    });

    // Cleanup processor
    this.queueManager.registerProcessor({
      name: 'cleanup',
      processor: this.processCleanupJob.bind(this),
      concurrency: 2,
    });

    logger.info('✅ Job processors registered');
  }

  private async processEmailJob(job: Job): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      logger.info(`📧 Processing email job ${job.id}`);
      
      const { to, subject, template, data } = job.data;
      
      // Simulate email sending
      await this.sleep(1000);
      
      logger.info(`📧 Email sent to ${to}: ${subject}`);
      
      return {
        success: true,
        data: { messageId: `email_${Date.now()}` },
      };
    } catch (error) {
      logger.error(`❌ Email job ${job.id} failed:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async processNotificationJob(job: Job): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      logger.info(`🔔 Processing notification job ${job.id}`);
      
      const { userId, type, message, data } = job.data;
      
      // Simulate notification sending
      await this.sleep(500);
      
      logger.info(`🔔 Notification sent to user ${userId}: ${type}`);
      
      return {
        success: true,
        data: { notificationId: `notif_${Date.now()}` },
      };
    } catch (error) {
      logger.error(`❌ Notification job ${job.id} failed:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async processDataJob(job: Job): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      logger.info(`📊 Processing data job ${job.id}`);
      
      const { operation, data } = job.data;
      
      // Simulate data processing
      await this.sleep(2000);
      
      logger.info(`📊 Data processing completed: ${operation}`);
      
      return {
        success: true,
        data: { processedAt: new Date().toISOString() },
      };
    } catch (error) {
      logger.error(`❌ Data job ${job.id} failed:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async processCleanupJob(job: Job): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      logger.info(`🧹 Processing cleanup job ${job.id}`);
      
      const { type, olderThan } = job.data;
      
      // Simulate cleanup operation
      await this.sleep(1500);
      
      logger.info(`🧹 Cleanup completed: ${type}`);
      
      return {
        success: true,
        data: { cleanedAt: new Date().toISOString() },
      };
    } catch (error) {
      logger.error(`❌ Cleanup job ${job.id} failed:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private setupGracefulShutdown(): void {
    const gracefulShutdown = async (signal: string) => {
      logger.info(`📴 Received ${signal}. Starting graceful shutdown...`);

      try {
        // Close queue manager
        await this.queueManager.close();
        logger.info('🔌 Queue manager closed');

        // Close database connection
        await disconnectDatabase();
        logger.info('🔌 Database connection closed');

        // Close Redis connection
        await disconnectRedis();
        logger.info('🔌 Redis connection closed');

        logger.info('✅ Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('❌ Error during graceful shutdown:', error);
        process.exit(1);
      }
    };

    // Handle different shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('❌ Uncaught Exception:', error);
      gracefulShutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('unhandledRejection');
    });
  }
}

// Start the queue worker
const worker = new QueueWorker();
worker.start().catch((error) => {
  logger.error('❌ Failed to start queue worker:', error);
  process.exit(1);
});

