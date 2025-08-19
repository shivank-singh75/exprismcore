import { ValidationSchema } from '@/types';

export const jobSchemas = {
  // Create job schema
  createJob: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        minLength: 1,
        maxLength: 100,
      },
      data: {
        type: 'object',
      },
      priority: {
        type: 'integer',
        minimum: 0,
        maximum: 10,
        default: 0,
      },
      maxAttempts: {
        type: 'integer',
        minimum: 1,
        maximum: 10,
        default: 3,
      },
      delay: {
        type: 'integer',
        minimum: 0,
        default: 0,
      },
      userId: {
        type: 'string',
        minLength: 1,
      },
    },
    required: ['name'],
    additionalProperties: false,
  } as ValidationSchema,

  // Update job schema
  updateJob: {
    type: 'object',
    properties: {
      status: {
        type: 'string',
        enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'],
      },
      attempts: {
        type: 'integer',
        minimum: 0,
      },
      error: {
        type: 'string',
        maxLength: 1000,
      },
      data: {
        type: 'object',
      },
      priority: {
        type: 'integer',
        minimum: 0,
        maximum: 10,
      },
    },
    additionalProperties: false,
  } as ValidationSchema,

  // Job ID parameter schema
  jobIdParam: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        minLength: 1,
        pattern: '^[a-zA-Z0-9_-]+$',
      },
    },
    required: ['id'],
    additionalProperties: false,
  } as ValidationSchema,

  // Job search schema
  jobSearch: {
    type: 'object',
    properties: {
      q: {
        type: 'string',
        minLength: 1,
        maxLength: 100,
      },
      page: {
        type: 'integer',
        minimum: 1,
        default: 1,
      },
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: 100,
        default: 10,
      },
      status: {
        type: 'string',
        enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'],
      },
      name: {
        type: 'string',
        minLength: 1,
        maxLength: 100,
      },
    },
    additionalProperties: false,
  } as ValidationSchema,

  // Job filters schema
  jobFilters: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        minLength: 1,
        maxLength: 100,
      },
      status: {
        type: 'string',
        enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'],
      },
      userId: {
        type: 'string',
        minLength: 1,
      },
      priority: {
        type: 'integer',
        minimum: 0,
        maximum: 10,
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
      },
      updatedAt: {
        type: 'string',
        format: 'date-time',
      },
    },
    additionalProperties: false,
  } as ValidationSchema,

  // Bulk retry jobs schema
  bulkRetryJobs: {
    type: 'object',
    properties: {
      jobIds: {
        type: 'array',
        items: {
          type: 'string',
          minLength: 1,
        },
        minItems: 1,
        maxItems: 100,
      },
    },
    required: ['jobIds'],
    additionalProperties: false,
  } as ValidationSchema,

  // Bulk cancel jobs schema
  bulkCancelJobs: {
    type: 'object',
    properties: {
      jobIds: {
        type: 'array',
        items: {
          type: 'string',
          minLength: 1,
        },
        minItems: 1,
        maxItems: 100,
      },
    },
    required: ['jobIds'],
    additionalProperties: false,
  } as ValidationSchema,

  // Bulk delete jobs schema
  bulkDeleteJobs: {
    type: 'object',
    properties: {
      jobIds: {
        type: 'array',
        items: {
          type: 'string',
          minLength: 1,
        },
        minItems: 1,
        maxItems: 100,
      },
    },
    required: ['jobIds'],
    additionalProperties: false,
  } as ValidationSchema,

  // Queue clean schema
  queueClean: {
    type: 'object',
    properties: {
      grace: {
        type: 'integer',
        minimum: 0,
        default: 86400000, // 24 hours in milliseconds
      },
      status: {
        type: 'string',
        enum: ['completed', 'failed', 'delayed', 'active', 'wait', 'waiting-children', 'paused', 'all'],
        default: 'completed',
      },
    },
    additionalProperties: false,
  } as ValidationSchema,

  // Queue stats schema
  queueStats: {
    type: 'object',
    properties: {
      queueName: {
        type: 'string',
        minLength: 1,
      },
    },
    additionalProperties: false,
  } as ValidationSchema,
};

