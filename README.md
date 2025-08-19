# ExprismCore - Scalable Node.js + TypeScript Boilerplate

A production-ready, scalable Node.js + TypeScript boilerplate with PostgreSQL, Prisma ORM, JWT authentication, BullMQ queues, and comprehensive middleware management.

## 🚀 Features

- **Node.js 22+** with TypeScript (strict mode)
- **PostgreSQL** with **Prisma ORM** for type-safe database operations
- **AJV** for request validation (no external validation libraries)
- **OOP Architecture** with Controllers + Services + Repositories
- **Base Classes** for reusability and consistency
- **Express.js** server with comprehensive middleware
- **JWT-based Authentication** with refresh tokens
- **BullMQ** for background job processing
- **Kernel Middleware** system for centralized middleware management
- **ESLint + Prettier** for code quality
- **Winston** logging with multiple transports
- **Graceful shutdown** handling
- **Comprehensive error handling**
- **Rate limiting** and security middleware
- **Health check** endpoints

## 🏗 Architecture

```
src/
├── config/           # Configuration files (database, redis, etc.)
├── core/            # Base classes (Controller, Service, Repository)
├── controllers/     # Request handlers
├── services/        # Business logic
├── repositories/    # Data access layer
├── routes/          # Express routes organized by module
├── middleware/      # Express middleware with Kernel system
├── queue/          # BullMQ queue management
├── utils/          # Utility functions (response, helpers, password, etc.)
├── types/          # TypeScript type definitions
├── validators/     # AJV validation schemas
├── workers/        # Background job workers
└── __tests__/      # Test files with comprehensive setup
```

## 📋 Prerequisites

- Node.js 22+
- PostgreSQL 12+
- Redis 6+
- npm or yarn

## 🛠 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd exprismcore
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=3000
   HOST=localhost
   
   DATABASE_URL="postgresql://username:password@localhost:5432/exprismcore?schema=public"
   JWT_SECRET=your-super-secret-jwt-key-here
   REDIS_URL=redis://localhost:6379
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Or run migrations
   npm run db:migrate
   
   # Seed with sample data
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Start the queue worker (optional)**
   ```bash
   npm run queue:worker
   ```

## 🚀 Available Scripts

```bash
# Development
npm run dev              # Start development server with hot reload
npm run build           # Build for production
npm run start           # Start production server

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema to database
npm run db:migrate      # Run database migrations
npm run db:studio       # Open Prisma Studio
npm run db:seed         # Seed database with sample data

# Queue Worker
npm run queue:worker    # Start background job worker

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint errors
npm run format          # Format code with Prettier

# Testing
npm run test            # Run tests
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Run tests with coverage
```

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/v1/users/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login
```http
POST /api/v1/users/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

#### Refresh Token
```http
POST /api/v1/users/refresh-token
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

#### Logout
```http
POST /api/v1/users/logout
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

### User Management Endpoints

#### Get Profile
```http
GET /api/v1/users/profile
Authorization: Bearer <access-token>
```

#### Update Profile
```http
PUT /api/v1/users/profile
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith"
}
```

#### Change Password
```http
POST /api/v1/users/change-password
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123"
}
```

### Admin Endpoints

#### Get All Users (Admin only)
```http
GET /api/v1/users?page=1&limit=10&orderBy=createdAt
Authorization: Bearer <admin-access-token>
```

#### Search Users (Moderator+)
```http
GET /api/v1/users/search?q=john&page=1&limit=10
Authorization: Bearer <moderator-access-token>
```

#### Get User by ID (Moderator+)
```http
GET /api/v1/users/:id
Authorization: Bearer <moderator-access-token>
```

#### Update User (Admin only)
```http
PUT /api/v1/users/:id
Authorization: Bearer <admin-access-token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith",
  "role": "MODERATOR"
}
```

#### Delete User (Admin only)
```http
DELETE /api/v1/users/:id
Authorization: Bearer <admin-access-token>
```

### Health Check
```http
GET /health
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3000` |
| `HOST` | Server host | `localhost` |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | Access token expiry | `24h` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `LOG_LEVEL` | Logging level | `info` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |
| `CORS_ORIGIN` | CORS allowed origin | `http://localhost:3000` |
| `BCRYPT_ROUNDS` | Password hashing rounds | `12` |

### Middleware Configuration

The application uses a **Kernel Middleware** system that allows you to:

- Enable/disable middleware dynamically
- Configure middleware options
- Add custom middleware
- Manage middleware order

```typescript
// Example: Custom middleware configuration
const kernel = app.getKernel();

kernel.registerMiddleware('customAuth', {
  enabled: true,
  options: { customOption: 'value' }
});

kernel.disableMiddleware('rateLimit');
kernel.enableMiddleware('compression');
```

## 🧪 Testing

The project includes Jest configuration for testing:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

## 📦 Queue System

The application includes a comprehensive queue system using BullMQ:

### Available Queues
- `email` - Email sending jobs
- `notification` - Push notifications
- `data-processing` - Data processing tasks
- `cleanup` - Cleanup operations

### Adding Jobs to Queue

```typescript
import { queueManager } from '@/queue/QueueManager';

// Add email job
await queueManager.addJob('email', {
  name: 'send-welcome-email',
  data: {
    to: 'user@example.com',
    subject: 'Welcome!',
    template: 'welcome',
    data: { name: 'John' }
  },
  priority: 1
});
```

### Starting Queue Worker

```bash
npm run queue:worker
```

## 🔒 Security Features

- **Helmet.js** for security headers
- **CORS** configuration
- **Rate limiting** to prevent abuse
- **JWT token** validation
- **Password hashing** with bcrypt
- **Input validation** with AJV
- **SQL injection** protection via Prisma
- **XSS protection** via Helmet

## 📝 Code Style

The project uses ESLint and Prettier for consistent code style:

```bash
# Check code style
npm run lint

# Fix code style issues
npm run lint:fix

# Format code
npm run format
```

## 🚀 Deployment

### Production Build

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Docker (Optional)

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist

EXPOSE 3000

CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.
