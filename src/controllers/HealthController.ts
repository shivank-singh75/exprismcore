import { BaseController } from '@/core/BaseController';
import { AuthenticatedRequest } from '@/types';
import { prisma } from '@/config/database';
import { redis } from '@/config/redis';
import { queueManager } from '@/queue/QueueManager';

export class HealthController extends BaseController {
  constructor() {
    super();
  }

  public async healthCheck(req: AuthenticatedRequest, res: any): Promise<void> {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
    };

    this.sendSuccess(res, health, 'Server is healthy');
  }

  public async systemStatus(req: AuthenticatedRequest, res: any): Promise<void> {
    try {
      // Check database connection
      await prisma.$queryRaw`SELECT 1`;
      const dbStatus = 'connected';

      // Check Redis connection
      const redisStatus = redis.status === 'ready' ? 'connected' : 'disconnected';

      // Check queue status
      const queueStatus = 'operational'; // TODO: Implement actual queue health check

      const status = {
        database: dbStatus,
        redis: redisStatus,
        queues: queueStatus,
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage(),
      };

      this.sendSuccess(res, status, 'System status retrieved');
    } catch (error) {
      this.logger.error('Health check failed:', error);
      this.sendError(res, 'System health check failed', 503);
    }
  }

  public async readinessCheck(req: AuthenticatedRequest, res: any): Promise<void> {
    try {
      // Check if the application is ready to receive traffic
      await prisma.$queryRaw`SELECT 1`;
      
      const readiness = {
        status: 'ready',
        timestamp: new Date().toISOString(),
        checks: {
          database: 'ready',
          redis: redis.status === 'ready' ? 'ready' : 'not_ready',
        },
      };

      this.sendSuccess(res, readiness, 'Application is ready');
    } catch (error) {
      this.logger.error('Readiness check failed:', error);
      this.sendError(res, 'Application not ready', 503);
    }
  }

  public async livenessCheck(req: AuthenticatedRequest, res: any): Promise<void> {
    // Simple liveness check - just check if the process is running
    const liveness = {
      status: 'alive',
      timestamp: new Date().toISOString(),
      pid: process.pid,
    };

    this.sendSuccess(res, liveness, 'Application is alive');
  }

  public async systemInfo(req: AuthenticatedRequest, res: any): Promise<void> {
    const info = {
      node: {
        version: process.version,
        platform: process.platform,
        arch: process.arch,
        pid: process.pid,
        uptime: process.uptime(),
      },
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      timestamp: new Date().toISOString(),
    };

    this.sendSuccess(res, info, 'System information retrieved');
  }

  public async metrics(req: AuthenticatedRequest, res: any): Promise<void> {
    try {
      // Get basic metrics
      const userCount = await prisma.user.count();
      const jobCount = await prisma.job.count();
      const activeJobs = await prisma.job.count({
        where: { status: { in: ['PENDING', 'PROCESSING'] } },
      });

      const metrics = {
        users: {
          total: userCount,
        },
        jobs: {
          total: jobCount,
          active: activeJobs,
          completed: await prisma.job.count({ where: { status: 'COMPLETED' } }),
          failed: await prisma.job.count({ where: { status: 'FAILED' } }),
        },
        system: {
          uptime: process.uptime(),
          memory: process.memoryUsage(),
          cpu: process.cpuUsage(),
        },
        timestamp: new Date().toISOString(),
      };

      this.sendSuccess(res, metrics, 'Metrics retrieved');
    } catch (error) {
      this.logger.error('Metrics collection failed:', error);
      this.sendError(res, 'Failed to collect metrics', 500);
    }
  }

  public async version(req: AuthenticatedRequest, res: any): Promise<void> {
    const version = {
      version: process.env.npm_package_version || '1.0.0',
      name: process.env.npm_package_name || 'exprismcore',
      description: process.env.npm_package_description || 'Scalable Node.js + TypeScript boilerplate',
      timestamp: new Date().toISOString(),
    };

    this.sendSuccess(res, version, 'Version information retrieved');
  }
}

