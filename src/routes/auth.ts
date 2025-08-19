import { Router } from 'express';
import { AuthController } from '@/controllers/AuthController';
import { validateBody } from '@/middleware/validation';
import { userSchemas } from '@/validators/user.schema';

const router = Router();
const authController = new AuthController();

// Authentication routes (public)
router.post('/login', validateBody(userSchemas.login), authController.login.bind(authController));
router.post('/register', validateBody(userSchemas.createUser), authController.register.bind(authController));
router.post('/refresh-token', validateBody(userSchemas.refreshToken), authController.refreshToken.bind(authController));
router.post('/logout', validateBody(userSchemas.logout), authController.logout.bind(authController));

// Password management routes (public)
router.post('/forgot-password', validateBody(userSchemas.passwordResetRequest), authController.forgotPassword.bind(authController));
router.post('/reset-password', validateBody(userSchemas.passwordResetConfirm), authController.resetPassword.bind(authController));

// Email verification routes (public)
router.post('/verify-email', validateBody(userSchemas.emailVerification), authController.verifyEmail.bind(authController));
router.post('/resend-verification', validateBody(userSchemas.resendVerificationEmail), authController.resendVerificationEmail.bind(authController));

// OAuth routes (if implemented)
router.get('/google', authController.googleAuth.bind(authController));
router.get('/google/callback', authController.googleAuthCallback.bind(authController));
router.get('/github', authController.githubAuth.bind(authController));
router.get('/github/callback', authController.githubAuthCallback.bind(authController));

export default router;

