import { Request, Response, NextFunction } from 'express';
import { UserRole, JobStatus } from '@prisma/client';

// Express types
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
}

export type RequestHandler = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => Promise<void> | void;

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// User types
export interface CreateUserDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  role?: UserRole;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

// Job types
export interface CreateJobDto {
  name: string;
  data?: Record<string, any>;
  priority?: number;
  maxAttempts?: number;
  userId?: string;
}

export interface UpdateJobDto {
  status?: JobStatus;
  attempts?: number;
  error?: string;
}

// Validation types
export interface ValidationSchema {
  type: 'object';
  properties: Record<string, any>;
  required?: string[];
  additionalProperties?: boolean;
}

// Middleware types
export interface MiddlewareConfig {
  enabled: boolean;
  options?: Record<string, any>;
}

export interface MiddlewareRegistry {
  [key: string]: MiddlewareConfig;
}

// Service types
export interface ServiceResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Repository types
export interface PaginationOptions {
  page?: number;
  limit?: number;
  orderBy?: Record<string, 'asc' | 'desc'>;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Queue types
export interface QueueJob {
  id: string;
  name: string;
  data?: Record<string, any>;
  priority?: number;
  delay?: number;
  attempts?: number;
  maxAttempts?: number;
}

export interface QueueJobResult {
  success: boolean;
  data?: any;
  error?: string;
}

