import express from "express";
import { isAuthenticated } from "../middlewares/auth.js";
import { InviteContorller, specialInviteController } from "../controllers/InviteContorller.js";


const router = express.Router();

router.post('/student', isAuthenticated, InviteContorller);
router.post('/special', isAuthenticated, specialInviteController);

export default router;