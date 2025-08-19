import { Router } from 'express';
import { JobController } from '@/controllers/JobController';
import { authenticateToken } from '@/middleware/auth';
import { validateBody, validateId, validatePagination } from '@/middleware/validation';
import { jobSchemas } from '@/validators/job.schema';

const router = Router();
const jobController = new JobController();

// All job routes require authentication
router.use(authenticateToken);

// Job management routes (authentication required)
router.get('/', validatePagination, jobController.getJobs.bind(jobController));
router.get('/search', jobController.searchJobs.bind(jobController));
router.get('/:id', validateId, jobController.getJobById.bind(jobController));
router.post('/', validateBody(jobSchemas.createJob), jobController.createJob.bind(jobController));
router.put('/:id', validateId, validateBody(jobSchemas.updateJob), jobController.updateJob.bind(jobController));
router.delete('/:id', validateId, jobController.deleteJob.bind(jobController));

// Job control routes (authentication required)
router.post('/:id/retry', validateId, jobController.retryJob.bind(jobController));
router.post('/:id/cancel', validateId, jobController.cancelJob.bind(jobController));
router.post('/:id/pause', validateId, jobController.pauseJob.bind(jobController));
router.post('/:id/resume', validateId, jobController.resumeJob.bind(jobController));

// Queue management routes (authentication required)
router.get('/queues/stats', jobController.getQueueStats.bind(jobController));
router.post('/queues/clean', jobController.cleanQueues.bind(jobController));
router.post('/queues/pause', jobController.pauseQueues.bind(jobController));
router.post('/queues/resume', jobController.resumeQueues.bind(jobController));

// Bulk operations (authentication required)
router.post('/bulk-retry', validateBody(jobSchemas.bulkRetryJobs), jobController.bulkRetryJobs.bind(jobController));
router.post('/bulk-cancel', validateBody(jobSchemas.bulkCancelJobs), jobController.bulkCancelJobs.bind(jobController));
router.post('/bulk-delete', validateBody(jobSchemas.bulkDeleteJobs), jobController.bulkDeleteJobs.bind(jobController));

export default router;

