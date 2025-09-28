import express from 'express';
import { getExternalJobs } from '../controllers/externalJobController.js';
import { isAuthenticated } from '../middlewares/auth.js';

const router = express.Router();

// Route to get external jobs
router.route('/getexternaljobs').get(isAuthenticated, getExternalJobs);

export default router;
