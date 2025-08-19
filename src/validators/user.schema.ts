import { ValidationSchema } from '@/types';

export const userSchemas = {
  // Create user schema
  createUser: {
    type: 'object',
    properties: {
      email: {
        type: 'string',
        format: 'email',
        minLength: 5,
        maxLength: 255,
      },
      password: {
        type: 'string',
        minLength: 8,
        maxLength: 128,
        pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]',
      },
      firstName: {
        type: 'string',
        minLength: 1,
        maxLength: 50,
        pattern: '^[a-zA-Z\\s]+$',
      },
      lastName: {
        type: 'string',
        minLength: 1,
        maxLength: 50,
        pattern: '^[a-zA-Z\\s]+$',
      },
    },
    required: ['email', 'password'],
    additionalProperties: false,
  } as ValidationSchema,

  // Login schema
  login: {
    type: 'object',
    properties: {
      email: {
        type: 'string',
        format: 'email',
      },
      password: {
        type: 'string',
        minLength: 1,
      },
    },
    required: ['email', 'password'],
    additionalProperties: false,
  } as ValidationSchema,

  // Update user schema
  updateUser: {
    type: 'object',
    properties: {
      firstName: {
        type: 'string',
        minLength: 1,
        maxLength: 50,
        pattern: '^[a-zA-Z\\s]+$',
      },
      lastName: {
        type: 'string',
        minLength: 1,
        maxLength: 50,
        pattern: '^[a-zA-Z\\s]+$',
      },
      isActive: {
        type: 'boolean',
      },
      role: {
        type: 'string',
        enum: ['USER', 'ADMIN', 'MODERATOR'],
      },
    },
    additionalProperties: false,
  } as ValidationSchema,

  // Change password schema
  changePassword: {
    type: 'object',
    properties: {
      currentPassword: {
        type: 'string',
        minLength: 1,
      },
      newPassword: {
        type: 'string',
        minLength: 8,
        maxLength: 128,
        pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]',
      },
      confirmPassword: {
        type: 'string',
        minLength: 1,
      },
    },
    required: ['currentPassword', 'newPassword', 'confirmPassword'],
    additionalProperties: false,
  } as ValidationSchema,

  // Refresh token schema
  refreshToken: {
    type: 'object',
    properties: {
      refreshToken: {
        type: 'string',
        minLength: 1,
      },
    },
    required: ['refreshToken'],
    additionalProperties: false,
  } as ValidationSchema,

  // Logout schema
  logout: {
    type: 'object',
    properties: {
      refreshToken: {
        type: 'string',
        minLength: 1,
      },
    },
    required: ['refreshToken'],
    additionalProperties: false,
  } as ValidationSchema,

  // User ID parameter schema
  userIdParam: {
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

  // User search schema
  userSearch: {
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
      role: {
        type: 'string',
        enum: ['USER', 'ADMIN', 'MODERATOR'],
      },
      isActive: {
        type: 'boolean',
      },
    },
    additionalProperties: false,
  } as ValidationSchema,

  // User filters schema
  userFilters: {
    type: 'object',
    properties: {
      email: {
        type: 'string',
        format: 'email',
      },
      firstName: {
        type: 'string',
        minLength: 1,
        maxLength: 50,
      },
      lastName: {
        type: 'string',
        minLength: 1,
        maxLength: 50,
      },
      role: {
        type: 'string',
        enum: ['USER', 'ADMIN', 'MODERATOR'],
      },
      isActive: {
        type: 'boolean',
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

  // Pagination schema
  pagination: {
    type: 'object',
    properties: {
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
      orderBy: {
        type: 'string',
        enum: ['id', 'email', 'firstName', 'lastName', 'role', 'isActive', 'createdAt', 'updatedAt'],
        default: 'createdAt',
      },
      order: {
        type: 'string',
        enum: ['asc', 'desc'],
        default: 'desc',
      },
    },
    additionalProperties: false,
  } as ValidationSchema,

  // Bulk operations schema
  bulkUserOperations: {
    type: 'object',
    properties: {
      userIds: {
        type: 'array',
        items: {
          type: 'string',
          minLength: 1,
        },
        minItems: 1,
        maxItems: 100,
      },
      operation: {
        type: 'string',
        enum: ['activate', 'deactivate', 'delete', 'changeRole'],
      },
      role: {
        type: 'string',
        enum: ['USER', 'ADMIN', 'MODERATOR'],
      },
    },
    required: ['userIds', 'operation'],
    additionalProperties: false,
  } as ValidationSchema,

  // Password reset request schema
  passwordResetRequest: {
    type: 'object',
    properties: {
      email: {
        type: 'string',
        format: 'email',
      },
    },
    required: ['email'],
    additionalProperties: false,
  } as ValidationSchema,

  // Password reset confirm schema
  passwordResetConfirm: {
    type: 'object',
    properties: {
      token: {
        type: 'string',
        minLength: 1,
      },
      newPassword: {
        type: 'string',
        minLength: 8,
        maxLength: 128,
        pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]',
      },
      confirmPassword: {
        type: 'string',
        minLength: 1,
      },
    },
    required: ['token', 'newPassword', 'confirmPassword'],
    additionalProperties: false,
  } as ValidationSchema,

  // Email verification schema
  emailVerification: {
    type: 'object',
    properties: {
      token: {
        type: 'string',
        minLength: 1,
      },
    },
    required: ['token'],
    additionalProperties: false,
  } as ValidationSchema,

  // Resend verification email schema
  resendVerificationEmail: {
    type: 'object',
    properties: {
      email: {
        type: 'string',
        format: 'email',
      },
    },
    required: ['email'],
    additionalProperties: false,
  } as ValidationSchema,
};

