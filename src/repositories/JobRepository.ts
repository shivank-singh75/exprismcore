import { Job, Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/BaseRepository';
import { PaginationOptions, PaginatedResult } from '@/types';

export interface JobFilters {
  name?: string;
  status?: string;
  userId?: string;
  priority?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export class JobRepository extends BaseRepository<Job> {
  constructor() {
    super('job');
  }

  public async findById(id: string): Promise<Job | null> {
    return super.findById(id);
  }

  public async findMany(filters?: JobFilters, options?: PaginationOptions): Promise<Job[]> {
    const where: Prisma.JobWhereInput = {};

    if (filters?.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }

    if (filters?.status) {
      where.status = filters.status as any;
    }

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    if (filters?.priority !== undefined) {
      where.priority = filters.priority;
    }

    if (filters?.createdAt) {
      where.createdAt = { gte: filters.createdAt };
    }

    if (filters?.updatedAt) {
      where.updatedAt = { gte: filters.updatedAt };
    }

    return super.findMany(where, options);
  }

  public async findManyWithPagination(filters?: JobFilters, options?: PaginationOptions): Promise<PaginatedResult<Job>> {
    const where: Prisma.JobWhereInput = {};

    if (filters?.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }

    if (filters?.status) {
      where.status = filters.status as any;
    }

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    if (filters?.priority !== undefined) {
      where.priority = filters.priority;
    }

    if (filters?.createdAt) {
      where.createdAt = { gte: filters.createdAt };
    }

    if (filters?.updatedAt) {
      where.updatedAt = { gte: filters.updatedAt };
    }

    return super.findManyWithPagination(where, options);
  }

  public async create(data: Prisma.JobCreateInput): Promise<Job> {
    return super.create(data);
  }

  public async update(id: string, data: Prisma.JobUpdateInput): Promise<Job> {
    return super.update(id, data);
  }

  public async delete(id: string): Promise<Job> {
    return super.delete(id);
  }

  public async count(filters?: JobFilters): Promise<number> {
    const where: Prisma.JobWhereInput = {};

    if (filters?.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }

    if (filters?.status) {
      where.status = filters.status as any;
    }

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    if (filters?.priority !== undefined) {
      where.priority = filters.priority;
    }

    return super.count(where);
  }

  public async exists(filters: JobFilters): Promise<boolean> {
    const where: Prisma.JobWhereInput = {};

    if (filters?.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }

    if (filters?.status) {
      where.status = filters.status as any;
    }

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    return super.exists(where);
  }

  public async searchJobs(searchTerm: string, options?: PaginationOptions): Promise<Job[]> {
    const where: Prisma.JobWhereInput = {
      OR: [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { error: { contains: searchTerm, mode: 'insensitive' } },
      ],
    };

    return super.findMany(where, options);
  }

  public async findJobsByStatus(status: string, options?: PaginationOptions): Promise<Job[]> {
    return super.findMany({ status: status as any }, options);
  }

  public async findJobsByUser(userId: string, options?: PaginationOptions): Promise<Job[]> {
    return super.findMany({ userId }, options);
  }

  public async findPendingJobs(options?: PaginationOptions): Promise<Job[]> {
    return this.findJobsByStatus('PENDING', options);
  }

  public async findFailedJobs(options?: PaginationOptions): Promise<Job[]> {
    return this.findJobsByStatus('FAILED', options);
  }

  public async findCompletedJobs(options?: PaginationOptions): Promise<Job[]> {
    return this.findJobsByStatus('COMPLETED', options);
  }

  public async updateJobStatus(id: string, status: string, error?: string): Promise<Job> {
    const updateData: Prisma.JobUpdateInput = {
      status: status as any,
      updatedAt: new Date(),
    };

    if (status === 'PROCESSING') {
      updateData.startedAt = new Date();
    } else if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
    } else if (status === 'FAILED') {
      updateData.failedAt = new Date();
      if (error) {
        updateData.error = error;
      }
    }

    return super.update(id, updateData);
  }

  public async incrementAttempts(id: string): Promise<Job> {
    const job = await this.findById(id);
    if (!job) {
      throw new Error('Job not found');
    }

    return super.update(id, {
      attempts: { increment: 1 },
      updatedAt: new Date(),
    });
  }

  public async cleanupOldJobs(olderThan: Date): Promise<number> {
    const result = await this.prisma.job.deleteMany({
      where: {
        createdAt: { lt: olderThan },
        status: { in: ['COMPLETED', 'FAILED', 'CANCELLED'] },
      },
    });

    return result.count;
  }

  public async getJobStats(): Promise<{
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    cancelled: number;
  }> {
    const [total, pending, processing, completed, failed, cancelled] = await Promise.all([
      this.count(),
      this.count({ status: 'PENDING' }),
      this.count({ status: 'PROCESSING' }),
      this.count({ status: 'COMPLETED' }),
      this.count({ status: 'FAILED' }),
      this.count({ status: 'CANCELLED' }),
    ]);

    return {
      total,
      pending,
      processing,
      completed,
      failed,
      cancelled,
    };
  }
}

