import dotenv from 'dotenv';
import { App } from './app';
import { connectDatabase, disconnectDatabase } from '@/config/database';
import { connectRedis, disconnectRedis } from '@/config/redis';
import { logger } from '@/utils/logger';

// Load environment variables
dotenv.config();

class Server {
  private app: App;
  private server: any;

  constructor() {
    this.app = new App();
  }

  public async start(): Promise<void> {
    try {
      // Connect to database
      await connectDatabase();
      logger.info('✅ Database connected');

      // Connect to Redis
      await connectRedis();
      logger.info('✅ Redis connected');

      // Start server
      const port = process.env.PORT || 3000;
      const host = process.env.HOST || 'localhost';

      this.server = this.app.app.listen(port, () => {
        logger.info(`🚀 Server running on http://${host}:${port}`);
        logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        logger.info(`🔗 Health check: http://${host}:${port}/health`);
      });

      // Graceful shutdown handling
      this.setupGracefulShutdown();

    } catch (error) {
      logger.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  }

  private setupGracefulShutdown(): void {
    const gracefulShutdown = async (signal: string) => {
      logger.info(`📴 Received ${signal}. Starting graceful shutdown...`);

      // Stop accepting new connections
      if (this.server) {
        this.server.close(() => {
          logger.info('🔌 HTTP server closed');
        });
      }

      try {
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

// Start the server
const server = new Server();
server.start().catch((error) => {
  logger.error('❌ Failed to start server:', error);
  process.exit(1);
});

