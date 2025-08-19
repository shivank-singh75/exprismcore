import { BaseController } from '@/core/BaseController';
import { JobService } from '@/services/JobService';
import { AuthenticatedRequest } from '@/types';

export class JobController extends BaseController {
  private jobService: JobService;

  constructor() {
    super();
    this.jobService = new JobService();
  }

  public async getJobs(req: AuthenticatedRequest, res: any): Promise<void> {
    const { page, limit, orderBy, order } = req.query;
    const options = {
      page: parseInt(page as string) || 1,
      limit: parseInt(limit as string) || 10,
      orderBy: orderBy ? { [orderBy as string]: order || 'desc' } : { createdAt: 'desc' },
    };

    const result = await this.jobService.getJobs(options);
    
    if (result.success) {
      this.sendPaginated(res, result.data?.jobs || [], result.data?.meta || {}, 'Jobs retrieved successfully');
    } else {
      this.sendError(res, result.error || 'Failed to get jobs', 400);
    }
  }

  public async searchJobs(req: AuthenticatedRequest, res: any): Promise<void> {
    const { q, page, limit } = req.query;
    
    if (!q) {
      this.sendError(res, 'Search query is required', 400);
      return;
    }

    const options = {
      page: parseInt(page as string) || 1,
      limit: parseInt(limit as string) || 10,
    };

    const result = await this.jobService.searchJobs(q as string, options);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Search completed successfully');
    } else {
      this.sendError(res, result.error || 'Search failed', 400);
    }
  }

  public async getJobById(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.jobService.getJobById(id);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Job retrieved successfully');
    } else {
      this.sendError(res, result.error || 'Failed to get job', 400);
    }
  }

  public async createJob(req: AuthenticatedRequest, res: any): Promise<void> {
    const result = await this.jobService.createJob(req.body);
    
    if (result.success) {
      this.sendCreated(res, result.data, 'Job created successfully');
    } else {
      this.sendError(res, result.error || 'Failed to create job', 400);
    }
  }

  public async updateJob(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.jobService.updateJob(id, req.body);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Job updated successfully');
    } else {
      this.sendError(res, result.error || 'Failed to update job', 400);
    }
  }

  public async deleteJob(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.jobService.deleteJob(id);
    
    if (result.success) {
      this.sendSuccess(res, null, 'Job deleted successfully');
    } else {
      this.sendError(res, result.error || 'Failed to delete job', 400);
    }
  }

  public async retryJob(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.jobService.retryJob(id);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Job retried successfully');
    } else {
      this.sendError(res, result.error || 'Failed to retry job', 400);
    }
  }

  public async cancelJob(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.jobService.cancelJob(id);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Job cancelled successfully');
    } else {
      this.sendError(res, result.error || 'Failed to cancel job', 400);
    }
  }

  public async pauseJob(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.jobService.pauseJob(id);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Job paused successfully');
    } else {
      this.sendError(res, result.error || 'Failed to pause job', 400);
    }
  }

  public async resumeJob(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.jobService.resumeJob(id);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Job resumed successfully');
    } else {
      this.sendError(res, result.error || 'Failed to resume job', 400);
    }
  }

  public async getQueueStats(req: AuthenticatedRequest, res: any): Promise<void> {
    const result = await this.jobService.getQueueStats();
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Queue stats retrieved successfully');
    } else {
      this.sendError(res, result.error || 'Failed to get queue stats', 400);
    }
  }

  public async cleanQueues(req: AuthenticatedRequest, res: any): Promise<void> {
    const result = await this.jobService.cleanQueues();
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Queues cleaned successfully');
    } else {
      this.sendError(res, result.error || 'Failed to clean queues', 400);
    }
  }

  public async pauseQueues(req: AuthenticatedRequest, res: any): Promise<void> {
    const result = await this.jobService.pauseQueues();
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Queues paused successfully');
    } else {
      this.sendError(res, result.error || 'Failed to pause queues', 400);
    }
  }

  public async resumeQueues(req: AuthenticatedRequest, res: any): Promise<void> {
    const result = await this.jobService.resumeQueues();
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Queues resumed successfully');
    } else {
      this.sendError(res, result.error || 'Failed to resume queues', 400);
    }
  }

  public async bulkRetryJobs(req: AuthenticatedRequest, res: any): Promise<void> {
    const { jobIds } = req.body;

    const result = await this.jobService.bulkRetryJobs(jobIds);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Jobs retried successfully');
    } else {
      this.sendError(res, result.error || 'Failed to retry jobs', 400);
    }
  }

  public async bulkCancelJobs(req: AuthenticatedRequest, res: any): Promise<void> {
    const { jobIds } = req.body;

    const result = await this.jobService.bulkCancelJobs(jobIds);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Jobs cancelled successfully');
    } else {
      this.sendError(res, result.error || 'Failed to cancel jobs', 400);
    }
  }

  public async bulkDeleteJobs(req: AuthenticatedRequest, res: any): Promise<void> {
    const { jobIds } = req.body;

    const result = await this.jobService.bulkDeleteJobs(jobIds);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Jobs deleted successfully');
    } else {
      this.sendError(res, result.error || 'Failed to delete jobs', 400);
    }
  }
}

