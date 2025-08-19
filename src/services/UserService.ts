import bcrypt from 'bcryptjs';
import { User, UserRole } from '@prisma/client';
import { BaseService } from '@/core/BaseService';
import { UserRepository, UserFilters } from '@/repositories/UserRepository';
import { CreateUserDto, UpdateUserDto, LoginDto } from '@/types';
import { jwtService } from '@/utils/jwt';
import { prisma } from '@/config/database';

export class UserService extends BaseService {
  private userRepository: UserRepository;

  constructor() {
    super();
    this.userRepository = new UserRepository();
  }

  public async createUser(userData: CreateUserDto): Promise<ServiceResponse<User>> {
    return this.handleAsync(async () => {
      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Hash password
      const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

      // Create user
      const user = await this.userRepository.create({
        email: userData.email,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: UserRole.USER,
        isActive: true,
      });

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }, 'Failed to create user');
  }

  public async login(loginData: LoginDto): Promise<ServiceResponse<{ user: Omit<User, 'password'>; tokens: { accessToken: string; refreshToken: string } }>> {
    return this.handleAsync(async () => {
      // Find user by email
      const user = await this.userRepository.findByEmail(loginData.email);
      if (!user || !user.isActive) {
        throw new Error('Invalid credentials');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Generate tokens
      const tokens = jwtService.generateTokenPair({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      // Store refresh token
      await this.storeRefreshToken(user.id, tokens.refreshToken);

      // Remove password from response
      const { password, ...userWithoutPassword } = user;

      return {
        user: userWithoutPassword,
        tokens,
      };
    }, 'Login failed');
  }

  public async refreshToken(refreshToken: string): Promise<ServiceResponse<{ accessToken: string; refreshToken: string }>> {
    return this.handleAsync(async () => {
      // Verify refresh token
      const payload = jwtService.verifyRefreshToken(refreshToken);

      // Check if refresh token exists in database
      const storedToken = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
        include: { user: true },
      });

      if (!storedToken || !storedToken.user.isActive) {
        throw new Error('Invalid refresh token');
      }

      // Generate new tokens
      const tokens = jwtService.generateTokenPair({
        id: storedToken.user.id,
        email: storedToken.user.email,
        role: storedToken.user.role,
      });

      // Update refresh token in database
      await prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: {
          token: tokens.refreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
      });

      return tokens;
    }, 'Token refresh failed');
  }

  public async logout(refreshToken: string): Promise<ServiceResponse<void>> {
    return this.handleAsync(async () => {
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }, 'Logout failed');
  }

  public async updateUser(id: string, updateData: UpdateUserDto): Promise<ServiceResponse<User>> {
    return this.handleAsync(async () => {
      const user = await this.userRepository.update(id, updateData);
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }, 'Failed to update user');
  }

  public async deleteUser(id: string): Promise<ServiceResponse<void>> {
    return this.handleAsync(async () => {
      await this.userRepository.delete(id);
    }, 'Failed to delete user');
  }

  public async getUserById(id: string): Promise<ServiceResponse<User>> {
    return this.handleAsync(async () => {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new Error('User not found');
      }
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }, 'Failed to get user');
  }

  public async getUsers(
    filters: UserFilters = {},
    options?: { page?: number; limit?: number; orderBy?: Record<string, 'asc' | 'desc'> }
  ): Promise<ServiceResponse<{ users: User[]; meta: any }>> {
    return this.handleAsync(async () => {
      const result = await this.userRepository.findManyWithPagination(filters, options);
      
      // Remove passwords from response
      const usersWithoutPasswords = result.data.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });

      return {
        users: usersWithoutPasswords,
        meta: result.meta,
      };
    }, 'Failed to get users');
  }

  public async searchUsers(searchTerm: string, options?: { page?: number; limit?: number }): Promise<ServiceResponse<User[]>> {
    return this.handleAsync(async () => {
      const users = await this.userRepository.searchUsers(searchTerm, options);
      return users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
    }, 'Failed to search users');
  }

  public async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<ServiceResponse<void>> {
    return this.handleAsync(async () => {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Hash new password
      const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      await this.userRepository.update(userId, { password: hashedNewPassword });
    }, 'Failed to change password');
  }

  private async storeRefreshToken(userId: string, token: string): Promise<void> {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });
  }

  public async cleanupExpiredTokens(): Promise<ServiceResponse<number>> {
    return this.handleAsync(async () => {
      return await this.userRepository.deleteExpiredRefreshTokens();
    }, 'Failed to cleanup expired tokens');
  }
}

