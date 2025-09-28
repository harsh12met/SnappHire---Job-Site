import express from "express";
import {
  employerGetAllApplications,
  getApplicationById,
  jobseekerDeleteApplication,
  jobseekerGetAllApplications,
  postApplication,
  acceptApplication,
  rejectApplication,
} from "../controllers/applicationController.js";
import { isAuthenticated } from "../middlewares/auth.js";
// import { HandleFile } from "../middlewares/fileHandle.js";

const router = express.Router();

router.post("/post", isAuthenticated, postApplication);
router.get("/employer/getall", isAuthenticated, employerGetAllApplications);
router.get("/jobseeker/getall", isAuthenticated, jobseekerGetAllApplications);
router.delete("/delete/:id", isAuthenticated, jobseekerDeleteApplication);
router.get("/:id", isAuthenticated, getApplicationById);

// Accept/Reject Application (Employer)
router.post("/accept", isAuthenticated, acceptApplication);
router.post("/reject", isAuthenticated, rejectApplication);

// AI Interview Analyzer
import { analyzeInterview } from "../controllers/applicationController.js";
router.post("/analyze-interview", isAuthenticated, analyzeInterview);

export default router;