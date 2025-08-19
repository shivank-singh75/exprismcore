import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Load environment variables for testing
dotenv.config({ path: '.env.test' });

// Global test setup
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  
  // Initialize test database connection
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/exprismcore_test',
      },
    },
  });

  // Clean up test database
  await prisma.refreshToken.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();

  await prisma.$disconnect();
});

// Global test teardown
afterAll(async () => {
  // Clean up any remaining test data
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/exprismcore_test',
      },
    },
  });

  await prisma.refreshToken.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();

  await prisma.$disconnect();
});

// Mock console methods to reduce noise in tests
const originalConsoleLog = console.log;
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeEach(() => {
  // Suppress console output during tests
  console.log = jest.fn();
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterEach(() => {
  // Restore console methods
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

// Global test utilities
global.testUtils = {
  // Generate test data
  generateTestUser: (overrides = {}) => ({
    email: `test-${Date.now()}@example.com`,
    password: 'TestPassword123!',
    firstName: 'Test',
    lastName: 'User',
    role: 'USER' as const,
    isActive: true,
    ...overrides,
  }),

  // Generate test JWT payload
  generateTestJwtPayload: (overrides = {}) => ({
    id: 'test-user-id',
    email: 'test@example.com',
    role: 'USER' as const,
    type: 'access' as const,
    ...overrides,
  }),

  // Generate test request object
  generateTestRequest: (overrides = {}) => ({
    body: {},
    query: {},
    params: {},
    headers: {},
    user: undefined,
    ...overrides,
  }),

  // Generate test response object
  generateTestResponse: () => {
    const res: any = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    return res;
  },

  // Generate test next function
  generateTestNext: () => jest.fn(),

  // Wait for async operations
  wait: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  // Mock Redis
  mockRedis: () => ({
    connect: jest.fn().mockResolvedValue(undefined),
    disconnect: jest.fn().mockResolvedValue(undefined),
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue('OK'),
    del: jest.fn().mockResolvedValue(1),
    exists: jest.fn().mockResolvedValue(0),
  }),

  // Mock BullMQ Queue
  mockQueue: () => ({
    add: jest.fn().mockResolvedValue({ id: 'test-job-id' }),
    getJob: jest.fn().mockResolvedValue(null),
    getJobs: jest.fn().mockResolvedValue([]),
    remove: jest.fn().mockResolvedValue(undefined),
    pause: jest.fn().mockResolvedValue(undefined),
    resume: jest.fn().mockResolvedValue(undefined),
    clean: jest.fn().mockResolvedValue(undefined),
    close: jest.fn().mockResolvedValue(undefined),
  }),

  // Mock BullMQ Worker
  mockWorker: () => ({
    on: jest.fn(),
    close: jest.fn().mockResolvedValue(undefined),
  }),

  // Mock Winston logger
  mockLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    child: jest.fn().mockReturnThis(),
  }),

  // Mock bcrypt
  mockBcrypt: () => ({
    hash: jest.fn().mockResolvedValue('hashed-password'),
    compare: jest.fn().mockResolvedValue(true),
  }),

  // Mock JWT
  mockJwt: () => ({
    sign: jest.fn().mockReturnValue('test-token'),
    verify: jest.fn().mockReturnValue({ id: 'test-user-id', email: 'test@example.com' }),
    decode: jest.fn().mockReturnValue({ id: 'test-user-id', email: 'test@example.com' }),
  }),

  // Mock AJV validator
  mockValidator: () => ({
    validate: jest.fn().mockReturnValue({ valid: true, data: {} }),
    addSchema: jest.fn(),
    getSchema: jest.fn(),
  }),

  // Mock Prisma client
  mockPrisma: () => ({
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    refreshToken: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
    },
    job: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    $transaction: jest.fn(),
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  }),

  // Test database helpers
  db: {
    // Clean up test data
    cleanup: async () => {
      const prisma = new PrismaClient({
        datasources: {
          db: {
            url: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/exprismcore_test',
          },
        },
      });

      await prisma.refreshToken.deleteMany();
      await prisma.job.deleteMany();
      await prisma.user.deleteMany();

      await prisma.$disconnect();
    },

    // Create test user
    createTestUser: async (data = {}) => {
      const prisma = new PrismaClient({
        datasources: {
          db: {
            url: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/exprismcore_test',
          },
        },
      });

      const user = await prisma.user.create({
        data: {
          email: `test-${Date.now()}@example.com`,
          password: 'hashed-password',
          firstName: 'Test',
          lastName: 'User',
          role: 'USER',
          isActive: true,
          ...data,
        },
      });

      await prisma.$disconnect();
      return user;
    },

    // Get test user
    getTestUser: async (id: string) => {
      const prisma = new PrismaClient({
        datasources: {
          db: {
            url: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/exprismcore_test',
          },
        },
      });

      const user = await prisma.user.findUnique({ where: { id } });
      await prisma.$disconnect();
      return user;
    },
  },
};

// Extend global types
declare global {
  namespace NodeJS {
    interface Global {
      testUtils: typeof global.testUtils;
    }
  }
}

