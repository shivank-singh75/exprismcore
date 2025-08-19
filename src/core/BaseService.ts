import { ServiceResponse, PaginationOptions, PaginatedResult } from '@/types';
import { logger } from '@/utils/logger';

export abstract class BaseService {
  protected logger = logger;

  protected createSuccessResponse<T>(
    data?: T,
    message?: string
  ): ServiceResponse<T> {
    return {
      success: true,
      data,
      message,
    };
  }

  protected createErrorResponse(
    error: string,
    data?: any
  ): ServiceResponse {
    return {
      success: false,
      error,
      data,
    };
  }

  protected async handleAsync<T>(
    operation: () => Promise<T>,
    errorMessage: string = 'Operation failed'
  ): Promise<ServiceResponse<T>> {
    try {
      const result = await operation();
      return this.createSuccessResponse(result);
    } catch (error) {
      this.logger.error(`${errorMessage}:`, error);
      return this.createErrorResponse(errorMessage);
    }
  }

  protected validatePaginationOptions(
    options: Partial<PaginationOptions>
  ): PaginationOptions {
    return {
      page: Math.max(1, options.page || 1),
      limit: Math.min(100, Math.max(1, options.limit || 10)),
      orderBy: options.orderBy || { createdAt: 'desc' },
    };
  }

  protected calculatePaginationMeta(
    total: number,
    page: number,
    limit: number
  ): {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } {
    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  protected createPaginatedResult<T>(
    data: T[],
    total: number,
    options: PaginationOptions
  ): PaginatedResult<T> {
    const meta = this.calculatePaginationMeta(total, options.page, options.limit);
    
    return {
      data,
      meta,
    };
  }

  protected validateId(id: string): boolean {
    return id && id.length > 0;
  }

  protected validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  protected sanitizeInput(input: string): string {
    return input.trim().replace(/[<>]/g, '');
  }

  protected generateRandomString(length: number = 10): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected retry<T>(
    operation: () => Promise<T>,
    maxAttempts: number = 3,
    delay: number = 1000
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      let attempts = 0;

      const attempt = async () => {
        try {
          attempts++;
          const result = await operation();
          resolve(result);
        } catch (error) {
          if (attempts >= maxAttempts) {
            reject(error);
          } else {
            setTimeout(attempt, delay * attempts);
          }
        }
      };

      attempt();
    });
  }

  // Generic CRUD helpers
  protected async createEntity<T>(
    createOperation: () => Promise<T>,
    errorMessage: string = 'Failed to create entity'
  ): Promise<ServiceResponse<T>> {
    return this.handleAsync(createOperation, errorMessage);
  }

  protected async updateEntity<T>(
    updateOperation: () => Promise<T>,
    errorMessage: string = 'Failed to update entity'
  ): Promise<ServiceResponse<T>> {
    return this.handleAsync(updateOperation, errorMessage);
  }

  protected async deleteEntity<T>(
    deleteOperation: () => Promise<T>,
    errorMessage: string = 'Failed to delete entity'
  ): Promise<ServiceResponse<T>> {
    return this.handleAsync(deleteOperation, errorMessage);
  }

  protected async findEntity<T>(
    findOperation: () => Promise<T | null>,
    errorMessage: string = 'Failed to find entity'
  ): Promise<ServiceResponse<T>> {
    return this.handleAsync(async () => {
      const result = await findOperation();
      if (!result) {
        throw new Error('Entity not found');
      }
      return result;
    }, errorMessage);
  }

  protected async findEntities<T>(
    findOperation: () => Promise<T[]>,
    errorMessage: string = 'Failed to find entities'
  ): Promise<ServiceResponse<T[]>> {
    return this.handleAsync(findOperation, errorMessage);
  }

  protected async findEntitiesWithPagination<T>(
    findOperation: () => Promise<PaginatedResult<T>>,
    errorMessage: string = 'Failed to find entities'
  ): Promise<ServiceResponse<PaginatedResult<T>>> {
    return this.handleAsync(findOperation, errorMessage);
  }

  protected async countEntities(
    countOperation: () => Promise<number>,
    errorMessage: string = 'Failed to count entities'
  ): Promise<ServiceResponse<number>> {
    return this.handleAsync(countOperation, errorMessage);
  }

  protected async existsEntity(
    existsOperation: () => Promise<boolean>,
    errorMessage: string = 'Failed to check entity existence'
  ): Promise<ServiceResponse<boolean>> {
    return this.handleAsync(existsOperation, errorMessage);
  }

  // Transaction helpers
  protected async withTransaction<T>(
    transactionOperation: () => Promise<T>,
    errorMessage: string = 'Transaction failed'
  ): Promise<ServiceResponse<T>> {
    return this.handleAsync(transactionOperation, errorMessage);
  }

  // Validation helpers
  protected validateEntityId(id: string, entityName: string = 'Entity'): void {
    if (!this.validateId(id)) {
      throw new Error(`${entityName} ID is invalid`);
    }
  }

  protected validateEmail(email: string): void {
    if (!this.validateEmail(email)) {
      throw new Error('Invalid email format');
    }
  }

  protected validateRequiredFields(data: any, requiredFields: string[]): void {
    const missingFields = requiredFields.filter(field => !data[field]);
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }
  }

  protected validateUniqueConstraint(
    existsOperation: () => Promise<boolean>,
    fieldName: string = 'field'
  ): void {
    if (existsOperation()) {
      throw new Error(`${fieldName} already exists`);
    }
  }

  // Business logic helpers
  protected async ensureEntityExists<T>(
    findOperation: () => Promise<T | null>,
    entityName: string = 'Entity'
  ): Promise<T> {
    const entity = await findOperation();
    if (!entity) {
      throw new Error(`${entityName} not found`);
    }
    return entity;
  }

  protected async ensureEntityNotExists(
    existsOperation: () => Promise<boolean>,
    entityName: string = 'Entity'
  ): Promise<void> {
    const exists = await existsOperation();
    if (exists) {
      throw new Error(`${entityName} already exists`);
    }
  }

  protected async ensurePermission(
    permissionCheck: () => Promise<boolean>,
    permissionName: string = 'permission'
  ): Promise<void> {
    const hasPermission = await permissionCheck();
    if (!hasPermission) {
      throw new Error(`Insufficient ${permissionName}`);
    }
  }
}
