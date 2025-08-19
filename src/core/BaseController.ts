import { Response } from 'express';
import { AuthenticatedRequest, ApiResponse, RequestHandler } from '@/types';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';

export abstract class BaseController {
  protected logger = logger;

  protected sendSuccess<T>(
    res: Response,
    data?: T,
    message?: string,
    statusCode: number = 200
  ): void {
    ResponseHelper.success(res, data, message, statusCode);
  }

  protected sendError(
    res: Response,
    error: string,
    statusCode: number = 400
  ): void {
    ResponseHelper.error(res, error, statusCode);
  }

  protected sendCreated<T>(
    res: Response,
    data?: T,
    message?: string
  ): void {
    ResponseHelper.created(res, data, message);
  }

  protected sendNoContent(res: Response): void {
    ResponseHelper.noContent(res);
  }

  protected sendPaginated<T>(
    res: Response,
    data: T[],
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    },
    message?: string
  ): void {
    ResponseHelper.paginated(res, data, meta, message);
  }

  protected sendValidationError(
    res: Response,
    errors: string[],
    message?: string
  ): void {
    ResponseHelper.validationError(res, errors, message);
  }

  protected sendUnauthorized(
    res: Response,
    message?: string
  ): void {
    ResponseHelper.unauthorized(res, message);
  }

  protected sendForbidden(
    res: Response,
    message?: string
  ): void {
    ResponseHelper.forbidden(res, message);
  }

  protected sendNotFound(
    res: Response,
    message?: string
  ): void {
    ResponseHelper.notFound(res, message);
  }

  protected sendConflict(
    res: Response,
    message?: string
  ): void {
    ResponseHelper.conflict(res, message);
  }

  protected sendInternalError(
    res: Response,
    message?: string
  ): void {
    ResponseHelper.internalError(res, message);
  }

  protected handleAsync(
    handler: RequestHandler
  ): RequestHandler {
    return async (req: AuthenticatedRequest, res: Response, next) => {
      try {
        await handler(req, res, next);
      } catch (error) {
        this.logger.error('Controller error:', error);
        this.sendError(res, 'Internal server error', 500);
      }
    };
  }

  protected validateRequest(
    req: AuthenticatedRequest,
    res: Response,
    requiredFields: string[]
  ): boolean {
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      this.sendError(
        res,
        `Missing required fields: ${missingFields.join(', ')}`,
        400
      );
      return false;
    }

    return true;
  }

  protected getUserId(req: AuthenticatedRequest): string | null {
    return req.user?.id || null;
  }

  protected getUserRole(req: AuthenticatedRequest): string | null {
    return req.user?.role || null;
  }

  protected isAdmin(req: AuthenticatedRequest): boolean {
    return req.user?.role === 'ADMIN';
  }

  protected isModerator(req: AuthenticatedRequest): boolean {
    return req.user?.role === 'MODERATOR' || req.user?.role === 'ADMIN';
  }
}
