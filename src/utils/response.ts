import { Response } from 'express';
import { ApiResponse } from '@/types';

export class ResponseHelper {
  /**
   * Send a successful response
   */
  static success<T>(
    res: Response,
    data?: T,
    message?: string,
    statusCode: number = 200
  ): void {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message,
    };

    res.status(statusCode).json(response);
  }

  /**
   * Send an error response
   */
  static error(
    res: Response,
    error: string,
    statusCode: number = 400,
    details?: any
  ): void {
    const response: ApiResponse = {
      success: false,
      error,
      ...(details && { data: details }),
    };

    res.status(statusCode).json(response);
  }

  /**
   * Send a created response (201)
   */
  static created<T>(
    res: Response,
    data?: T,
    message?: string
  ): void {
    this.success(res, data, message, 201);
  }

  /**
   * Send a no content response (204)
   */
  static noContent(res: Response): void {
    res.status(204).send();
  }

  /**
   * Send a paginated response
   */
  static paginated<T>(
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
    const response: ApiResponse<T[]> = {
      success: true,
      data,
      message,
      meta,
    };

    res.status(200).json(response);
  }

  /**
   * Send a validation error response
   */
  static validationError(
    res: Response,
    errors: string[],
    message: string = 'Validation failed'
  ): void {
    this.error(res, message, 400, { errors });
  }

  /**
   * Send an unauthorized response (401)
   */
  static unauthorized(
    res: Response,
    message: string = 'Unauthorized'
  ): void {
    this.error(res, message, 401);
  }

  /**
   * Send a forbidden response (403)
   */
  static forbidden(
    res: Response,
    message: string = 'Forbidden'
  ): void {
    this.error(res, message, 403);
  }

  /**
   * Send a not found response (404)
   */
  static notFound(
    res: Response,
    message: string = 'Resource not found'
  ): void {
    this.error(res, message, 404);
  }

  /**
   * Send a conflict response (409)
   */
  static conflict(
    res: Response,
    message: string = 'Resource conflict'
  ): void {
    this.error(res, message, 409);
  }

  /**
   * Send an internal server error response (500)
   */
  static internalError(
    res: Response,
    message: string = 'Internal server error'
  ): void {
    this.error(res, message, 500);
  }

  /**
   * Send a service unavailable response (503)
   */
  static serviceUnavailable(
    res: Response,
    message: string = 'Service temporarily unavailable'
  ): void {
    this.error(res, message, 503);
  }

  /**
   * Send a rate limit exceeded response (429)
   */
  static rateLimitExceeded(
    res: Response,
    message: string = 'Rate limit exceeded'
  ): void {
    this.error(res, message, 429);
  }

  /**
   * Send a bad request response (400)
   */
  static badRequest(
    res: Response,
    message: string = 'Bad request'
  ): void {
    this.error(res, message, 400);
  }

  /**
   * Send a method not allowed response (405)
   */
  static methodNotAllowed(
    res: Response,
    message: string = 'Method not allowed'
  ): void {
    this.error(res, message, 405);
  }

  /**
   * Send a not acceptable response (406)
   */
  static notAcceptable(
    res: Response,
    message: string = 'Not acceptable'
  ): void {
    this.error(res, message, 406);
  }

  /**
   * Send a request timeout response (408)
   */
  static requestTimeout(
    res: Response,
    message: string = 'Request timeout'
  ): void {
    this.error(res, message, 408);
  }

  /**
   * Send a gone response (410)
   */
  static gone(
    res: Response,
    message: string = 'Resource gone'
  ): void {
    this.error(res, message, 410);
  }

  /**
   * Send a precondition failed response (412)
   */
  static preconditionFailed(
    res: Response,
    message: string = 'Precondition failed'
  ): void {
    this.error(res, message, 412);
  }

  /**
   * Send a payload too large response (413)
   */
  static payloadTooLarge(
    res: Response,
    message: string = 'Payload too large'
  ): void {
    this.error(res, message, 413);
  }

  /**
   * Send an unsupported media type response (415)
   */
  static unsupportedMediaType(
    res: Response,
    message: string = 'Unsupported media type'
  ): void {
    this.error(res, message, 415);
  }

  /**
   * Send a too many requests response (429)
   */
  static tooManyRequests(
    res: Response,
    message: string = 'Too many requests'
  ): void {
    this.error(res, message, 429);
  }

  /**
   * Send a request header fields too large response (431)
   */
  static headerFieldsTooLarge(
    res: Response,
    message: string = 'Request header fields too large'
  ): void {
    this.error(res, message, 431);
  }

  /**
   * Send a unavailable for legal reasons response (451)
   */
  static unavailableForLegalReasons(
    res: Response,
    message: string = 'Unavailable for legal reasons'
  ): void {
    this.error(res, message, 451);
  }
}

