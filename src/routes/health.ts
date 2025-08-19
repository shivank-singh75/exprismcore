import { Router } from 'express';
import { HealthController } from '@/controllers/HealthController';

const router = Router();
const healthController = new HealthController();

// Health check routes
router.get('/', healthController.healthCheck.bind(healthController));
router.get('/status', healthController.systemStatus.bind(healthController));
router.get('/ready', healthController.readinessCheck.bind(healthController));
router.get('/live', healthController.livenessCheck.bind(healthController));

// System information routes
router.get('/info', healthController.systemInfo.bind(healthController));
router.get('/metrics', healthController.metrics.bind(healthController));
router.get('/version', healthController.version.bind(healthController));

export default router;

