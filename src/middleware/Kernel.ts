import { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { MiddlewareRegistry, MiddlewareConfig } from '@/types';
import { logger } from '@/utils/logger';

export interface MiddlewareGroup {
  name: string;
  middlewares: Array<{
    name: string;
    middleware: (req: Request, res: Response, next: NextFunction) => void;
    config: MiddlewareConfig;
  }>;
}

export class Kernel {
  private app: Express;
  private middlewareRegistry: MiddlewareRegistry = {};
  private middlewareGroups: Map<string, MiddlewareGroup> = new Map();

  constructor(app: Express) {
    this.app = app;
    this.initializeDefaultMiddleware();
    this.initializeMiddlewareGroups();
  }

  private initializeDefaultMiddleware(): void {
    // Security middleware
    this.registerMiddleware('helmet', {
      enabled: true,
      options: {
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'https:'],
          },
        },
      },
    });

    // CORS middleware
    this.registerMiddleware('cors', {
      enabled: true,
      options: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
      },
    });

    // Compression middleware
    this.registerMiddleware('compression', {
      enabled: true,
      options: {
        level: 6,
        threshold: 1024,
      },
    });

    // Logging middleware
    this.registerMiddleware('morgan', {
      enabled: true,
      options: {
        format: 'combined',
        stream: {
          write: (message: string) => {
            logger.info(message.trim());
          },
        },
      },
    });

    // Rate limiting middleware
    this.registerMiddleware('rateLimit', {
      enabled: true,
      options: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
        max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
        message: {
          success: false,
          error: 'Too many requests from this IP, please try again later.',
        },
        standardHeaders: true,
        legacyHeaders: false,
      },
    });

    // Body parsing middleware
    this.registerMiddleware('jsonParser', {
      enabled: true,
      options: {
        limit: '10mb',
      },
    });

    this.registerMiddleware('urlencodedParser', {
      enabled: true,
      options: {
        extended: true,
        limit: '10mb',
      },
    });
  }

  public registerMiddleware(
    name: string,
    config: MiddlewareConfig
  ): void {
    this.middlewareRegistry[name] = config;
  }

  public enableMiddleware(name: string): void {
    if (this.middlewareRegistry[name]) {
      this.middlewareRegistry[name].enabled = true;
    }
  }

  public disableMiddleware(name: string): void {
    if (this.middlewareRegistry[name]) {
      this.middlewareRegistry[name].enabled = false;
    }
  }

  public getMiddlewareConfig(name: string): MiddlewareConfig | undefined {
    return this.middlewareRegistry[name];
  }

  public getAllMiddlewareConfigs(): MiddlewareRegistry {
    return { ...this.middlewareRegistry };
  }

  private initializeMiddlewareGroups(): void {
    // Global middleware group
    this.createMiddlewareGroup('global', [
      { name: 'helmet', config: this.middlewareRegistry['helmet'] },
      { name: 'cors', config: this.middlewareRegistry['cors'] },
      { name: 'compression', config: this.middlewareRegistry['compression'] },
      { name: 'morgan', config: this.middlewareRegistry['morgan'] },
      { name: 'rateLimit', config: this.middlewareRegistry['rateLimit'] },
      { name: 'jsonParser', config: this.middlewareRegistry['jsonParser'] },
      { name: 'urlencodedParser', config: this.middlewareRegistry['urlencodedParser'] },
    ]);

    // Auth middleware group
    this.createMiddlewareGroup('auth', []);

    // Throttle middleware group
    this.createMiddlewareGroup('throttle', []);

    // Validation middleware group
    this.createMiddlewareGroup('validation', []);

    // Logging middleware group
    this.createMiddlewareGroup('logging', []);
  }

  public createMiddlewareGroup(name: string, middlewares: Array<{ name: string; config: MiddlewareConfig }>): void {
    const group: MiddlewareGroup = {
      name,
      middlewares: middlewares
        .filter(m => m.config?.enabled)
        .map(m => ({
          name: m.name,
          middleware: this.getMiddlewareFunction(m.name),
          config: m.config,
        })),
    };

    this.middlewareGroups.set(name, group);
    logger.info(`Middleware group created: ${name}`);
  }

  private getMiddlewareFunction(name: string): (req: Request, res: Response, next: NextFunction) => void {
    switch (name) {
      case 'helmet':
        return require('helmet')(this.middlewareRegistry['helmet']?.options);
      case 'cors':
        return require('cors')(this.middlewareRegistry['cors']?.options);
      case 'compression':
        return require('compression')(this.middlewareRegistry['compression']?.options);
      case 'morgan':
        return require('morgan')(this.middlewareRegistry['morgan']?.options?.format || 'combined', this.middlewareRegistry['morgan']?.options?.stream);
      case 'rateLimit':
        return require('express-rate-limit')(this.middlewareRegistry['rateLimit']?.options);
      case 'jsonParser':
        return require('express').json(this.middlewareRegistry['jsonParser']?.options);
      case 'urlencodedParser':
        return require('express').urlencoded(this.middlewareRegistry['urlencodedParser']?.options);
      default:
        return (req: Request, res: Response, next: NextFunction) => next();
    }
  }

  public applyMiddleware(): void {
    // Apply middleware groups in order
    this.applyMiddlewareGroup('global');
    this.applyMiddlewareGroup('auth');
    this.applyMiddlewareGroup('throttle');
    this.applyMiddlewareGroup('validation');
    this.applyMiddlewareGroup('logging');
    this.applyCustomMiddleware();
  }

  public applyMiddlewareGroup(groupName: string): void {
    const group = this.middlewareGroups.get(groupName);
    if (!group) {
      logger.warn(`Middleware group not found: ${groupName}`);
      return;
    }

    group.middlewares.forEach(({ name, middleware, config }) => {
      if (config.enabled) {
        this.app.use(middleware);
        logger.info(`Applied middleware: ${name} (group: ${groupName})`);
      }
    });
  }

  public getMiddlewareGroup(name: string): MiddlewareGroup | undefined {
    return this.middlewareGroups.get(name);
  }

  public getAllMiddlewareGroups(): Map<string, MiddlewareGroup> {
    return new Map(this.middlewareGroups);
  }

  public addMiddlewareToGroup(groupName: string, middlewareName: string, middleware: (req: Request, res: Response, next: NextFunction) => void, config: MiddlewareConfig = { enabled: true }): void {
    const group = this.middlewareGroups.get(groupName);
    if (!group) {
      logger.warn(`Middleware group not found: ${groupName}`);
      return;
    }

    group.middlewares.push({ name: middlewareName, middleware, config });
    logger.info(`Added middleware ${middlewareName} to group ${groupName}`);
  }

  private applyHelmet(): void {
    const config = this.middlewareRegistry['helmet'];
    if (config?.enabled) {
      this.app.use(helmet(config.options));
    }
  }

  private applyCors(): void {
    const config = this.middlewareRegistry['cors'];
    if (config?.enabled) {
      this.app.use(cors(config.options));
    }
  }

  private applyCompression(): void {
    const config = this.middlewareRegistry['compression'];
    if (config?.enabled) {
      this.app.use(compression(config.options));
    }
  }

  private applyMorgan(): void {
    const config = this.middlewareRegistry['morgan'];
    if (config?.enabled) {
      this.app.use(morgan(config.options?.format || 'combined', config.options?.stream));
    }
  }

  private applyRateLimit(): void {
    const config = this.middlewareRegistry['rateLimit'];
    if (config?.enabled) {
      this.app.use(rateLimit(config.options));
    }
  }

  private applyBodyParsers(): void {
    const jsonConfig = this.middlewareRegistry['jsonParser'];
    if (jsonConfig?.enabled) {
      this.app.use(require('express').json(jsonConfig.options));
    }

    const urlencodedConfig = this.middlewareRegistry['urlencodedParser'];
    if (urlencodedConfig?.enabled) {
      this.app.use(require('express').urlencoded(urlencodedConfig.options));
    }
  }

  private applyCustomMiddleware(): void {
    // Apply any custom middleware registered
    Object.entries(this.middlewareRegistry).forEach(([name, config]) => {
      if (config.enabled && !['helmet', 'cors', 'compression', 'morgan', 'rateLimit', 'jsonParser', 'urlencodedParser'].includes(name)) {
        // Custom middleware application logic
        logger.info(`Applying custom middleware: ${name}`);
      }
    });
  }

  public addCustomMiddleware(
    name: string,
    middleware: (req: Request, res: Response, next: NextFunction) => void,
    config: MiddlewareConfig = { enabled: true }
  ): void {
    this.registerMiddleware(name, config);
    if (config.enabled) {
      this.app.use(middleware);
    }
  }

  public removeMiddleware(name: string): void {
    delete this.middlewareRegistry[name];
  }

  public getEnabledMiddleware(): string[] {
    return Object.entries(this.middlewareRegistry)
      .filter(([, config]) => config.enabled)
      .map(([name]) => name);
  }
}
