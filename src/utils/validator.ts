import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { ValidationSchema } from '@/types';

const ajv = new Ajv({
  allErrors: true,
  coerceTypes: true,
  useDefaults: true,
  strict: false,
});

addFormats(ajv);

// Custom formats
ajv.addFormat('password', {
  type: 'string',
  validate: (password: string) => {
    return password.length >= 8 && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password);
  },
});

ajv.addFormat('email', {
  type: 'string',
  validate: (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },
});

export class Validator {
  private static instance: Validator;
  private ajv: Ajv;

  private constructor() {
    this.ajv = ajv;
  }

  public static getInstance(): Validator {
    if (!Validator.instance) {
      Validator.instance = new Validator();
    }
    return Validator.instance;
  }

  public validate<T = any>(schema: ValidationSchema, data: any): { valid: boolean; data?: T; errors?: string[] } {
    const validate = this.ajv.compile(schema);
    const valid = validate(data);

    if (valid) {
      return { valid: true, data: data as T };
    }

    const errors = validate.errors?.map(error => {
      const field = error.instancePath || error.schemaPath;
      return `${field} ${error.message}`;
    }) || [];

    return { valid: false, errors };
  }

  public addSchema(schema: ValidationSchema, name: string): void {
    this.ajv.addSchema(schema, name);
  }

  public getSchema(name: string): ValidationSchema | undefined {
    return this.ajv.getSchema(name)?.schema as ValidationSchema;
  }
}

// Predefined schemas
export const schemas = {
  createUser: {
    type: 'object',
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string', format: 'password', minLength: 8 },
      firstName: { type: 'string', minLength: 1, maxLength: 50 },
      lastName: { type: 'string', minLength: 1, maxLength: 50 },
    },
    required: ['email', 'password'],
    additionalProperties: false,
  } as ValidationSchema,

  login: {
    type: 'object',
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 1 },
    },
    required: ['email', 'password'],
    additionalProperties: false,
  } as ValidationSchema,

  updateUser: {
    type: 'object',
    properties: {
      firstName: { type: 'string', minLength: 1, maxLength: 50 },
      lastName: { type: 'string', minLength: 1, maxLength: 50 },
      isActive: { type: 'boolean' },
      role: { type: 'string', enum: ['USER', 'ADMIN', 'MODERATOR'] },
    },
    additionalProperties: false,
  } as ValidationSchema,

  createJob: {
    type: 'object',
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 100 },
      data: { type: 'object' },
      priority: { type: 'integer', minimum: 0, maximum: 10 },
      maxAttempts: { type: 'integer', minimum: 1, maximum: 10 },
    },
    required: ['name'],
    additionalProperties: false,
  } as ValidationSchema,

  pagination: {
    type: 'object',
    properties: {
      page: { type: 'integer', minimum: 1, default: 1 },
      limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
      orderBy: { type: 'string' },
      order: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
    },
    additionalProperties: false,
  } as ValidationSchema,
};

export const validator = Validator.getInstance();

