import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest, ValidationSchema } from '@/types';
import { validator } from '@/utils/validator';

export const validateBody = (schema: ValidationSchema) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const result = validator.validate(schema, req.body);
    
    if (!result.valid) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: result.errors,
      });
      return;
    }

    // Replace body with validated data
    req.body = result.data;
    next();
  };
};

export const validateQuery = (schema: ValidationSchema) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const result = validator.validate(schema, req.query);
    
    if (!result.valid) {
      res.status(400).json({
        success: false,
        error: 'Query validation failed',
        details: result.errors,
      });
      return;
    }

    // Replace query with validated data
    req.query = result.data;
    next();
  };
};

export const validateParams = (schema: ValidationSchema) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const result = validator.validate(schema, req.params);
    
    if (!result.valid) {
      res.status(400).json({
        success: false,
        error: 'Parameter validation failed',
        details: result.errors,
      });
      return;
    }

    // Replace params with validated data
    req.params = result.data;
    next();
  };
};

export const validateHeaders = (schema: ValidationSchema) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const result = validator.validate(schema, req.headers);
    
    if (!result.valid) {
      res.status(400).json({
        success: false,
        error: 'Header validation failed',
        details: result.errors,
      });
      return;
    }

    next();
  };
};

// Predefined validation schemas for common use cases
export const commonSchemas = {
  idParam: {
    type: 'object',
    properties: {
      id: { type: 'string', minLength: 1 },
    },
    required: ['id'],
    additionalProperties: false,
  } as ValidationSchema,

  paginationQuery: {
    type: 'object',
    properties: {
      page: { type: 'integer', minimum: 1, default: 1 },
      limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
      orderBy: { type: 'string' },
      order: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
    },
    additionalProperties: false,
  } as ValidationSchema,

  searchQuery: {
    type: 'object',
    properties: {
      q: { type: 'string', minLength: 1, maxLength: 100 },
      page: { type: 'integer', minimum: 1, default: 1 },
      limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
    },
    additionalProperties: false,
  } as ValidationSchema,
};

// Convenience functions for common validations
export const validateId = validateParams(commonSchemas.idParam);
export const validatePagination = validateQuery(commonSchemas.paginationQuery);
export const validateSearch = validateQuery(commonSchemas.searchQuery);

