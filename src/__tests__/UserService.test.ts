import { UserService } from '@/services/UserService';
import { UserRepository } from '@/repositories/UserRepository';
import { PasswordHelper } from '@/utils/password';
import { jwtService } from '@/utils/jwt';
import { prisma } from '@/config/database';

// Mock dependencies
jest.mock('@/repositories/UserRepository');
jest.mock('@/utils/password');
jest.mock('@/utils/jwt');
jest.mock('@/config/database');

describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    userService = new UserService();
    mockUserRepository = new UserRepository() as jest.Mocked<UserRepository>;
  });

  describe('createUser', () => {
    it('should create a user successfully', async () => {
      // Arrange
      const userData = {
        email: 'test@example.com',
        password: 'TestPassword123!',
        firstName: 'Test',
        lastName: 'User',
      };

      const hashedPassword = 'hashed-password';
      const createdUser = {
        id: 'user-id',
        email: userData.email,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (PasswordHelper.hash as jest.Mock).mockResolvedValue(hashedPassword);
      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (mockUserRepository.create as jest.Mock).mockResolvedValue(createdUser);

      // Act
      const result = await userService.createUser(userData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.email).toBe(userData.email);
      expect(result.data?.password).toBeUndefined(); // Password should be removed
      expect(PasswordHelper.hash).toHaveBeenCalledWith(userData.password, 12);
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(userData.email);
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        email: userData.email,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: 'USER',
        isActive: true,
      });
    });

    it('should return error if user already exists', async () => {
      // Arrange
      const userData = {
        email: 'existing@example.com',
        password: 'TestPassword123!',
      };

      const existingUser = {
        id: 'existing-user-id',
        email: userData.email,
        password: 'existing-hash',
        firstName: 'Existing',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(existingUser);

      // Act
      const result = await userService.createUser(userData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('User with this email already exists');
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(userData.email);
    });

    it('should handle password hashing errors', async () => {
      // Arrange
      const userData = {
        email: 'test@example.com',
        password: 'TestPassword123!',
      };

      (PasswordHelper.hash as jest.Mock).mockRejectedValue(new Error('Hashing failed'));

      // Act
      const result = await userService.createUser(userData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to create user');
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      // Arrange
      const loginData = {
        email: 'test@example.com',
        password: 'TestPassword123!',
      };

      const user = {
        id: 'user-id',
        email: loginData.email,
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const tokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(user);
      (PasswordHelper.compare as jest.Mock).mockResolvedValue(true);
      (jwtService.generateTokenPair as jest.Mock).mockReturnValue(tokens);
      (prisma.refreshToken.create as jest.Mock).mockResolvedValue({
        id: 'token-id',
        token: tokens.refreshToken,
        userId: user.id,
        expiresAt: new Date(),
        createdAt: new Date(),
      });

      // Act
      const result = await userService.login(loginData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.user.email).toBe(loginData.email);
      expect(result.data?.tokens).toEqual(tokens);
      expect(PasswordHelper.compare).toHaveBeenCalledWith(loginData.password, user.password);
      expect(jwtService.generateTokenPair).toHaveBeenCalledWith({
        id: user.id,
        email: user.email,
        role: user.role,
      });
    });

    it('should return error for invalid credentials', async () => {
      // Arrange
      const loginData = {
        email: 'test@example.com',
        password: 'WrongPassword123!',
      };

      const user = {
        id: 'user-id',
        email: loginData.email,
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(user);
      (PasswordHelper.compare as jest.Mock).mockResolvedValue(false);

      // Act
      const result = await userService.login(loginData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });

    it('should return error for inactive user', async () => {
      // Arrange
      const loginData = {
        email: 'inactive@example.com',
        password: 'TestPassword123!',
      };

      const inactiveUser = {
        id: 'user-id',
        email: loginData.email,
        password: 'hashed-password',
        firstName: 'Inactive',
        lastName: 'User',
        role: 'USER',
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(inactiveUser);

      // Act
      const result = await userService.login(loginData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });
  });

  describe('getUserById', () => {
    it('should return user successfully', async () => {
      // Arrange
      const userId = 'user-id';
      const user = {
        id: userId,
        email: 'test@example.com',
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.findById as jest.Mock).mockResolvedValue(user);

      // Act
      const result = await userService.getUserById(userId);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.id).toBe(userId);
      expect(result.data?.password).toBeUndefined(); // Password should be removed
    });

    it('should return error if user not found', async () => {
      // Arrange
      const userId = 'non-existent-id';
      (mockUserRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act
      const result = await userService.getUserById(userId);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to get user');
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      // Arrange
      const userId = 'user-id';
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
      };

      const updatedUser = {
        id: userId,
        email: 'test@example.com',
        password: 'hashed-password',
        firstName: updateData.firstName,
        lastName: updateData.lastName,
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.update as jest.Mock).mockResolvedValue(updatedUser);

      // Act
      const result = await userService.updateUser(userId, updateData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.firstName).toBe(updateData.firstName);
      expect(result.data?.lastName).toBe(updateData.lastName);
      expect(mockUserRepository.update).toHaveBeenCalledWith(userId, updateData);
    });
  });

  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      // Arrange
      const userId = 'user-id';
      (mockUserRepository.delete as jest.Mock).mockResolvedValue({} as any);

      // Act
      const result = await userService.deleteUser(userId);

      // Assert
      expect(result.success).toBe(true);
      expect(mockUserRepository.delete).toHaveBeenCalledWith(userId);
    });
  });

  describe('searchUsers', () => {
    it('should search users successfully', async () => {
      // Arrange
      const searchTerm = 'john';
      const users = [
        {
          id: 'user-1',
          email: 'john.doe@example.com',
          password: 'hashed-password',
          firstName: 'John',
          lastName: 'Doe',
          role: 'USER',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      (mockUserRepository.searchUsers as jest.Mock).mockResolvedValue(users);

      // Act
      const result = await userService.searchUsers(searchTerm);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data).toHaveLength(1);
      expect(result.data?.[0].firstName).toBe('John');
      expect(mockUserRepository.searchUsers).toHaveBeenCalledWith(searchTerm, undefined);
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      // Arrange
      const userId = 'user-id';
      const currentPassword = 'OldPassword123!';
      const newPassword = 'NewPassword123!';

      const user = {
        id: userId,
        email: 'test@example.com',
        password: 'old-hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const hashedNewPassword = 'new-hashed-password';

      (mockUserRepository.findById as jest.Mock).mockResolvedValue(user);
      (PasswordHelper.compare as jest.Mock).mockResolvedValue(true);
      (PasswordHelper.hash as jest.Mock).mockResolvedValue(hashedNewPassword);
      (mockUserRepository.update as jest.Mock).mockResolvedValue(user);

      // Act
      const result = await userService.changePassword(userId, currentPassword, newPassword);

      // Assert
      expect(result.success).toBe(true);
      expect(PasswordHelper.compare).toHaveBeenCalledWith(currentPassword, user.password);
      expect(PasswordHelper.hash).toHaveBeenCalledWith(newPassword, 12);
      expect(mockUserRepository.update).toHaveBeenCalledWith(userId, { password: hashedNewPassword });
    });

    it('should return error for incorrect current password', async () => {
      // Arrange
      const userId = 'user-id';
      const currentPassword = 'WrongPassword123!';
      const newPassword = 'NewPassword123!';

      const user = {
        id: userId,
        email: 'test@example.com',
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.findById as jest.Mock).mockResolvedValue(user);
      (PasswordHelper.compare as jest.Mock).mockResolvedValue(false);

      // Act
      const result = await userService.changePassword(userId, currentPassword, newPassword);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to change password');
    });
  });
});

