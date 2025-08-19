import { PrismaClient, Prisma } from '@prisma/client';
import { PaginationOptions, PaginatedResult } from '@/types';
import { prisma } from '@/config/database';
import { logger } from '@/utils/logger';

export abstract class BaseRepository<T = any> {
  protected prisma: PrismaClient;
  protected logger = logger;
  protected modelName: string;

  constructor(modelName: string) {
    this.prisma = prisma;
    this.modelName = modelName;
  }

  protected async findById(id: string): Promise<T | null> {
    try {
      const result = await (this.prisma as any)[this.modelName].findUnique({
        where: { id },
      });
      return result;
    } catch (error) {
      this.logger.error(`Error finding ${this.modelName} by id:`, error);
      throw error;
    }
  }

  protected async findMany(
    where?: Prisma.Sql,
    options?: PaginationOptions
  ): Promise<T[]> {
    try {
      const paginationOptions = this.buildPaginationOptions(options);
      
      const result = await (this.prisma as any)[this.modelName].findMany({
        where,
        ...paginationOptions,
      });
      
      return result;
    } catch (error) {
      this.logger.error(`Error finding ${this.modelName}:`, error);
      throw error;
    }
  }

  protected async findManyWithPagination(
    where?: Prisma.Sql,
    options?: PaginationOptions
  ): Promise<PaginatedResult<T>> {
    try {
      const paginationOptions = this.buildPaginationOptions(options);
      
      const [data, total] = await Promise.all([
        (this.prisma as any)[this.modelName].findMany({
          where,
          ...paginationOptions,
        }),
        (this.prisma as any)[this.modelName].count({ where }),
      ]);

      const meta = this.calculatePaginationMeta(
        total,
        paginationOptions.skip / paginationOptions.take + 1,
        paginationOptions.take
      );

      return { data, meta };
    } catch (error) {
      this.logger.error(`Error finding ${this.modelName} with pagination:`, error);
      throw error;
    }
  }

  protected async create(data: any): Promise<T> {
    try {
      const result = await (this.prisma as any)[this.modelName].create({
        data,
      });
      return result;
    } catch (error) {
      this.logger.error(`Error creating ${this.modelName}:`, error);
      throw error;
    }
  }

  protected async update(id: string, data: any): Promise<T> {
    try {
      const result = await (this.prisma as any)[this.modelName].update({
        where: { id },
        data,
      });
      return result;
    } catch (error) {
      this.logger.error(`Error updating ${this.modelName}:`, error);
      throw error;
    }
  }

  protected async delete(id: string): Promise<T> {
    try {
      const result = await (this.prisma as any)[this.modelName].delete({
        where: { id },
      });
      return result;
    } catch (error) {
      this.logger.error(`Error deleting ${this.modelName}:`, error);
      throw error;
    }
  }

  protected async count(where?: Prisma.Sql): Promise<number> {
    try {
      const result = await (this.prisma as any)[this.modelName].count({
        where,
      });
      return result;
    } catch (error) {
      this.logger.error(`Error counting ${this.modelName}:`, error);
      throw error;
    }
  }

  protected async exists(where: Prisma.Sql): Promise<boolean> {
    try {
      const count = await this.count(where);
      return count > 0;
    } catch (error) {
      this.logger.error(`Error checking existence of ${this.modelName}:`, error);
      throw error;
    }
  }

  protected buildPaginationOptions(options?: PaginationOptions) {
    if (!options) {
      return {
        take: 10,
        skip: 0,
        orderBy: { createdAt: 'desc' },
      };
    }

    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 10));
    const skip = (page - 1) * limit;

    return {
      take: limit,
      skip,
      orderBy: options.orderBy || { createdAt: 'desc' },
    };
  }

  protected calculatePaginationMeta(
    total: number,
    page: number,
    limit: number
  ) {
    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  protected async transaction<R>(
    operation: (tx: Prisma.TransactionClient) => Promise<R>
  ): Promise<R> {
    try {
      return await this.prisma.$transaction(operation);
    } catch (error) {
      this.logger.error(`Transaction error in ${this.modelName}:`, error);
      throw error;
    }
  }

  protected buildWhereClause(filters: Record<string, any>): Prisma.Sql {
    const where: Record<string, any> = {};

    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null && value !== '') {
        if (typeof value === 'string' && value.includes('%')) {
          where[key] = { contains: value.replace(/%/g, '') };
        } else {
          where[key] = value;
        }
      }
    }

    return where;
  }
}

