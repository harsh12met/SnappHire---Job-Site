import express from 'express';
import { analyzeResume, getResumeJobRecommendations } from '../controllers/resumeController.js';
import { isAuthenticated } from '../middlewares/auth.js';

const router = express.Router();

// Route to analyze resume
router.route('/analyze').post(isAuthenticated, analyzeResume);

// Route to get job recommendations based on resume skills
router.route('/recommendations').post(isAuthenticated, getResumeJobRecommendations);

export default router;
