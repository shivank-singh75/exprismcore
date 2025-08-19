import { Router } from 'express';
import userRoutes from './users';
import authRoutes from './auth';
import healthRoutes from './health';
import jobRoutes from './jobs';

const router = Router();

// API version prefix
const API_VERSION = '/v1';

// Health check routes (no version prefix)
router.use('/health', healthRoutes);

// API routes with version prefix
router.use(`${API_VERSION}/users`, userRoutes);
router.use(`${API_VERSION}/auth`, authRoutes);
router.use(`${API_VERSION}/jobs`, jobRoutes);

// 404 handler for API routes
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found',
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  });
});

export default router;

