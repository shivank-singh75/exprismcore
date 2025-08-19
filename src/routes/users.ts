import { Router } from 'express';
import { UserController } from '@/controllers/UserController';
import { authenticateToken } from '@/middleware/auth';
import { validateBody, validateId, validatePagination } from '@/middleware/validation';
import { userSchemas } from '@/validators/user.schema';

const router = Router();
const userController = new UserController();

// Public routes (no authentication required)
router.post('/register', validateBody(userSchemas.createUser), userController.register.bind(userController));
router.post('/login', validateBody(userSchemas.login), userController.login.bind(userController));
router.post('/refresh-token', validateBody(userSchemas.refreshToken), userController.refreshToken.bind(userController));
router.post('/logout', validateBody(userSchemas.logout), userController.logout.bind(userController));

// Password reset routes (public)
router.post('/forgot-password', validateBody(userSchemas.passwordResetRequest), userController.forgotPassword.bind(userController));
router.post('/reset-password', validateBody(userSchemas.passwordResetConfirm), userController.resetPassword.bind(userController));

// Email verification routes (public)
router.post('/verify-email', validateBody(userSchemas.emailVerification), userController.verifyEmail.bind(userController));
router.post('/resend-verification', validateBody(userSchemas.resendVerificationEmail), userController.resendVerificationEmail.bind(userController));

// Protected routes (authentication required)
router.use(authenticateToken);

// User profile routes
router.get('/profile', userController.getProfile.bind(userController));
router.put('/profile', validateBody(userSchemas.updateUser), userController.updateProfile.bind(userController));
router.post('/change-password', validateBody(userSchemas.changePassword), userController.changePassword.bind(userController));

// User management routes (authentication required)
router.get('/', validatePagination, userController.getUsers.bind(userController));
router.get('/search', userController.searchUsers.bind(userController));
router.get('/:id', validateId, userController.getUserById.bind(userController));

// User management routes (authentication required)
router.put('/:id', validateId, validateBody(userSchemas.updateUser), userController.updateUser.bind(userController));
router.delete('/:id', validateId, userController.deleteUser.bind(userController));

// Bulk operations (authentication required)
router.post('/bulk-operations', validateBody(userSchemas.bulkUserOperations), userController.bulkOperations.bind(userController));

export default router;

