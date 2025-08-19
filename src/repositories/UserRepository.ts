import { User, Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/BaseRepository';
import { PaginationOptions, PaginatedResult } from '@/types';

export interface UserFilters {
  email?: string;
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  role?: string;
}

export class UserRepository extends BaseRepository<User> {
  constructor() {
    super('user');
  }

  public async findByEmail(email: string): Promise<User | null> {
    try {
      return await this.prisma.user.findUnique({
        where: { email },
      });
    } catch (error) {
      this.logger.error('Error finding user by email:', error);
      throw error;
    }
  }

  public async findById(id: string): Promise<User | null> {
    return super.findById(id);
  }

  public async findMany(
    filters: UserFilters = {},
    options?: PaginationOptions
  ): Promise<User[]> {
    const where = this.buildWhereClause(filters);
    return super.findMany(where, options);
  }

  public async findManyWithPagination(
    filters: UserFilters = {},
    options?: PaginationOptions
  ): Promise<PaginatedResult<User>> {
    const where = this.buildWhereClause(filters);
    return super.findManyWithPagination(where, options);
  }

  public async create(data: Prisma.UserCreateInput): Promise<User> {
    return super.create(data);
  }

  public async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return super.update(id, data);
  }

  public async delete(id: string): Promise<User> {
    return super.delete(id);
  }

  public async count(filters: UserFilters = {}): Promise<number> {
    const where = this.buildWhereClause(filters);
    return super.count(where);
  }

  public async exists(filters: UserFilters): Promise<boolean> {
    const where = this.buildWhereClause(filters);
    return super.exists(where);
  }

  public async findActiveUsers(options?: PaginationOptions): Promise<User[]> {
    return this.findMany({ isActive: true }, options);
  }

  public async findUsersByRole(role: string, options?: PaginationOptions): Promise<User[]> {
    return this.findMany({ role }, options);
  }

  public async searchUsers(
    searchTerm: string,
    options?: PaginationOptions
  ): Promise<User[]> {
    const where: Prisma.UserWhereInput = {
      OR: [
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { firstName: { contains: searchTerm, mode: 'insensitive' } },
        { lastName: { contains: searchTerm, mode: 'insensitive' } },
      ],
    };

    return this.prisma.user.findMany({
      where,
      ...this.buildPaginationOptions(options),
    });
  }

  public async deactivateUser(id: string): Promise<User> {
    return this.update(id, { isActive: false });
  }

  public async activateUser(id: string): Promise<User> {
    return this.update(id, { isActive: true });
  }

  public async updateUserRole(id: string, role: string): Promise<User> {
    return this.update(id, { role });
  }

  public async getUsersWithRefreshTokens(): Promise<User[]> {
    return this.prisma.user.findMany({
      include: {
        refreshTokens: true,
      },
    });
  }

  public async deleteExpiredRefreshTokens(): Promise<number> {
    const result = await this.prisma.refreshToken.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
    return result.count;
  }
}

