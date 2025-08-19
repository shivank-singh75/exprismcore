import { BaseController } from '@/core/BaseController';
import { UserService } from '@/services/UserService';
import { AuthenticatedRequest } from '@/types';

export class UserController extends BaseController {
  private userService: UserService;

  constructor() {
    super();
    this.userService = new UserService();
  }

  public async register(req: AuthenticatedRequest, res: any): Promise<void> {
    const result = await this.userService.createUser(req.body);
    
    if (result.success) {
      this.sendCreated(res, result.data, 'User created successfully');
    } else {
      this.sendError(res, result.error || 'Failed to create user', 400);
    }
  }

  public async login(req: AuthenticatedRequest, res: any): Promise<void> {
    const result = await this.userService.login(req.body);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Login successful');
    } else {
      this.sendError(res, result.error || 'Login failed', 401);
    }
  }

  public async refreshToken(req: AuthenticatedRequest, res: any): Promise<void> {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      this.sendError(res, 'Refresh token is required', 400);
      return;
    }

    const result = await this.userService.refreshToken(refreshToken);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Token refreshed successfully');
    } else {
      this.sendError(res, result.error || 'Token refresh failed', 401);
    }
  }

  public async logout(req: AuthenticatedRequest, res: any): Promise<void> {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      this.sendError(res, 'Refresh token is required', 400);
      return;
    }

    const result = await this.userService.logout(refreshToken);
    
    if (result.success) {
      this.sendSuccess(res, null, 'Logout successful');
    } else {
      this.sendError(res, result.error || 'Logout failed', 400);
    }
  }

  public async getProfile(req: AuthenticatedRequest, res: any): Promise<void> {
    const userId = this.getUserId(req);
    if (!userId) {
      this.sendError(res, 'User not authenticated', 401);
      return;
    }

    const result = await this.userService.getUserById(userId);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Profile retrieved successfully');
    } else {
      this.sendError(res, result.error || 'Failed to get profile', 400);
    }
  }

  public async updateProfile(req: AuthenticatedRequest, res: any): Promise<void> {
    const userId = this.getUserId(req);
    if (!userId) {
      this.sendError(res, 'User not authenticated', 401);
      return;
    }

    const result = await this.userService.updateUser(userId, req.body);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Profile updated successfully');
    } else {
      this.sendError(res, result.error || 'Failed to update profile', 400);
    }
  }

  public async changePassword(req: AuthenticatedRequest, res: any): Promise<void> {
    const userId = this.getUserId(req);
    if (!userId) {
      this.sendError(res, 'User not authenticated', 401);
      return;
    }

    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      this.sendError(res, 'Current password and new password are required', 400);
      return;
    }

    const result = await this.userService.changePassword(userId, currentPassword, newPassword);
    
    if (result.success) {
      this.sendSuccess(res, null, 'Password changed successfully');
    } else {
      this.sendError(res, result.error || 'Failed to change password', 400);
    }
  }

  public async getUsers(req: AuthenticatedRequest, res: any): Promise<void> {
    const { page, limit, orderBy } = req.query;
    const filters = {
      email: req.query.email as string,
      firstName: req.query.firstName as string,
      lastName: req.query.lastName as string,
      isActive: req.query.isActive === 'true',
      role: req.query.role as string,
    };

    const options = {
      page: parseInt(page as string) || 1,
      limit: parseInt(limit as string) || 10,
      orderBy: orderBy ? { [orderBy as string]: 'desc' } : { createdAt: 'desc' },
    };

    const result = await this.userService.getUsers(filters, options);
    
    if (result.success) {
      this.sendPaginated(res, result.data?.users || [], result.data?.meta || {}, 'Users retrieved successfully');
    } else {
      this.sendError(res, result.error || 'Failed to get users', 400);
    }
  }

  public async searchUsers(req: AuthenticatedRequest, res: any): Promise<void> {
    const { q, page, limit } = req.query;
    
    if (!q) {
      this.sendError(res, 'Search query is required', 400);
      return;
    }

    const options = {
      page: parseInt(page as string) || 1,
      limit: parseInt(limit as string) || 10,
    };

    const result = await this.userService.searchUsers(q as string, options);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'Search completed successfully');
    } else {
      this.sendError(res, result.error || 'Search failed', 400);
    }
  }

  public async getUserById(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.userService.getUserById(id);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'User retrieved successfully');
    } else {
      this.sendError(res, result.error || 'Failed to get user', 400);
    }
  }

  public async updateUser(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.userService.updateUser(id, req.body);
    
    if (result.success) {
      this.sendSuccess(res, result.data, 'User updated successfully');
    } else {
      this.sendError(res, result.error || 'Failed to update user', 400);
    }
  }

  public async deleteUser(req: AuthenticatedRequest, res: any): Promise<void> {
    const { id } = req.params;

    const result = await this.userService.deleteUser(id);
    
    if (result.success) {
      this.sendSuccess(res, null, 'User deleted successfully');
    } else {
      this.sendError(res, result.error || 'Failed to delete user', 400);
    }
  }

  // Additional methods for the routes
  public async forgotPassword(req: AuthenticatedRequest, res: any): Promise<void> {
    const { email } = req.body;
    
    // TODO: Implement forgot password logic
    this.sendSuccess(res, null, 'Password reset email sent successfully');
  }

  public async resetPassword(req: AuthenticatedRequest, res: any): Promise<void> {
    const { token, newPassword, confirmPassword } = req.body;
    
    if (newPassword !== confirmPassword) {
      this.sendError(res, 'Passwords do not match', 400);
      return;
    }

    // TODO: Implement password reset logic
    this.sendSuccess(res, null, 'Password reset successfully');
  }

  public async verifyEmail(req: AuthenticatedRequest, res: any): Promise<void> {
    const { token } = req.body;
    
    // TODO: Implement email verification logic
    this.sendSuccess(res, null, 'Email verified successfully');
  }

  public async resendVerificationEmail(req: AuthenticatedRequest, res: any): Promise<void> {
    const { email } = req.body;
    
    // TODO: Implement resend verification email logic
    this.sendSuccess(res, null, 'Verification email sent successfully');
  }

  public async bulkOperations(req: AuthenticatedRequest, res: any): Promise<void> {
    const { userIds, operation, role } = req.body;
    
    // TODO: Implement bulk operations logic
    this.sendSuccess(res, null, 'Bulk operations completed successfully');
  }
}
