import express from 'express';
import { getInterviewFeedback } from '../controllers/interviewBotController.js';

const router = express.Router();

router.post('/feedback', getInterviewFeedback);

export default router;
