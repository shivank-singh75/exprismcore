import express from 'express';
import { Kernel } from '@/middleware/Kernel';
import routes from '@/routes';
import { logger } from '@/utils/logger';

export class App {
  public app: express.Application;
  private kernel: Kernel;

  constructor() {
    this.app = express();
    this.kernel = new Kernel(this.app);
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddleware(): void {
    this.kernel.applyMiddleware();
    logger.info('Middleware initialized');
  }

  private initializeRoutes(): void {
    // Use the centralized routes
    this.app.use('/api', routes);

    // 404 handler for non-API routes
    this.app.use('*', (req, res) => {
      res.status(404).json({
        success: false,
        error: 'Route not found',
        path: req.originalUrl,
        timestamp: new Date().toISOString(),
      });
    });

    logger.info('Routes initialized');
  }

  private initializeErrorHandling(): void {
    // Global error handler
    this.app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      logger.error('Unhandled error:', error);

      // Handle Prisma errors
      if (error.code === 'P2002') {
        return res.status(409).json({
          success: false,
          error: 'Resource already exists',
        });
      }

      if (error.code === 'P2025') {
        return res.status(404).json({
          success: false,
          error: 'Resource not found',
        });
      }

      // Handle validation errors
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.details,
        });
      }

      // Handle JWT errors
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: 'Invalid token',
        });
      }

      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: 'Token expired',
        });
      }

      // Default error response
      const statusCode = error.statusCode || 500;
      const message = error.message || 'Internal server error';

      res.status(statusCode).json({
        success: false,
        error: process.env.NODE_ENV === 'production' ? 'Internal server error' : message,
      });
    });

    logger.info('Error handling initialized');
  }

  public getKernel(): Kernel {
    return this.kernel;
  }
}
