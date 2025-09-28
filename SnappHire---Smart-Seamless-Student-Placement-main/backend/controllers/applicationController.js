import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Application } from "../models/applicationSchema.js";
import { Job } from "../models/jobSchema.js";
import cloudinary from "cloudinary"

cloudinary.v2.config({
  cloud_name: "diyuxn0ik",
  api_key: "712983282771923",
  api_secret: "sz6MvqBsKL-_FGCRFvVY-Kv3msg"
});

export const postApplication = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Employer") {
    return next(
      new ErrorHandler("Employer not allowed to access this resource.", 400)
    );
  }
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Resume File Required!", 400));
  }

  const { resume } = req.files;
  const allowedFormats = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
  if (!allowedFormats.includes(resume.mimetype)) {
    return next(
      new ErrorHandler("Invalid file type. Please upload a PNG file.", 400)
    );
  }
  const cloudinaryResponse = await cloudinary.uploader.upload(
    resume.tempFilePath
  );

  if (!cloudinaryResponse || cloudinaryResponse.error) {
    console.error(
      "Cloudinary Error:",
      cloudinaryResponse.error || "Unknown Cloudinary error"
    );
    return next(new ErrorHandler("Failed to upload Resume to Cloudinary", 500));
  }
  const { name, email, coverLetter, phone, address, jobId } = req.body;
  const applicantID = {
    user: req.user._id,
    role: "Student",
  };
  if (!jobId) {
    return next(new ErrorHandler("Job not found!", 404));
  }
  const jobDetails = await Job.findById(jobId);
  if (!jobDetails) {
    return next(new ErrorHandler("Job not found!", 404));
  }

  const employerID = {
    user: jobDetails.postedBy,
    role: "Employer",
  };
  if (
    !name ||
    !email ||
    !coverLetter ||
    !phone ||
    !address ||
    !applicantID ||
    !employerID ||
    !resume
  ) {
    return next(new ErrorHandler("Please fill all fields.", 400));
  }
  const application = await Application.create({
    name,
    email,
    coverLetter,
    phone,
    address,
    applicantID,
    employerID,
    jobId: jobDetails._id,
    resume: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
  });

  console.log(application);
  res.status(200).json({
    success: true,
    message: "Application Submitted!",
    application,
  });
});

export const employerGetAllApplications = catchAsyncErrors(
  async (req, res, next) => {
    const { role } = req.user;
    if (role === "Student") {
      return next(
        new ErrorHandler("Job Seeker not allowed to access this resource.", 400)
      );
    }
    const { _id } = req.user;
    const applications = await Application.find({ "employerID.user": _id });
    res.status(200).json({
      success: true,
      applications,
    });
  }
);

export const jobseekerGetAllApplications = catchAsyncErrors(
  async (req, res, next) => {
    const { role, special } = req.user;
    if (role === "Employer" && special === "special") {
      return next(
        new ErrorHandler("Employer not allowed to access this resource.", 400)
      );
    }
    const { _id } = req.user;
    const applications = await Application.find({ "applicantID.user": _id });
    res.status(200).json({
      success: true,
      applications,
    });
  }
);

export const jobseekerDeleteApplication = catchAsyncErrors(
  async (req, res, next) => {
    const { role } = req.user;
    if (role === "Employer") {
      return next(
        new ErrorHandler("Employer not allowed to access this resource.", 400)
      );
    }
    const { id } = req.params;
    const application = await Application.findById(id);
    if (!application) {
      return next(new ErrorHandler("Application not found!", 404));
    }
    await application.deleteOne();
    res.status(200).json({
      success: true,
      message: "Application Deleted!",
    });
  }
);



export const getApplicationById = catchAsyncErrors(
  async(req, res, next)=>{
    const { id } = req.params;
    const application = await Application.find({jobId: id});
    if (!application) {
      return next(new ErrorHandler("Application not found!", 404));
    }
    res.status(200).json({
      success: true,
      message: "got applications",
      application
    })
  }
);

// Accept Application (Employer)
import { transcribeAudio } from "../utils/speechToText.js";

export const analyzeInterview = catchAsyncErrors(async (req, res, next) => {
  const { applicationId } = req.body;
  if (!applicationId) return next(new ErrorHandler("Application ID required", 400));
  if (!req.files || !req.files.audio) return next(new ErrorHandler("Audio file required", 400));

  // Ensure uploads directory exists
  import('fs').then(fs => {
    if (!fs.existsSync('./uploads')) {
      fs.mkdirSync('./uploads');
    }
  });
  // Save audio file temporarily
  const audioFile = req.files.audio;
  const tempPath = `./uploads/${Date.now()}_${audioFile.name}`;
  await audioFile.mv(tempPath);

  // Transcribe audio
  let transcript;
  try {
    transcript = await transcribeAudio(tempPath);
  } catch (err) {
    return next(new ErrorHandler("Speech-to-text failed: " + err.message, 500));
  }

  // Enhanced: More keywords
  const keywords = [
    "teamwork", "leadership", "communication", "JavaScript", "problem solving", "initiative", "project", "deadline", "collaboration", "learning",
    "creativity", "adaptability", "critical thinking", "python", "react", "node.js", "express", "mentorship", "presentation", "research", "data analysis"
  ];
  const found = keywords.filter(kw => transcript.toLowerCase().includes(kw));
  const score = Math.round((found.length / keywords.length) * 100);

  // Sentiment analysis (basic)
  const positiveWords = ["excited", "enthusiastic", "passionate", "enjoy", "love", "happy", "motivated", "confident", "proud", "success", "achieve", "improve"];
  const negativeWords = ["difficult", "struggle", "problem", "fail", "challenge", "hard", "stress", "nervous", "worried", "doubt"];
  const posCount = positiveWords.filter(word => transcript.toLowerCase().includes(word)).length;
  const negCount = negativeWords.filter(word => transcript.toLowerCase().includes(word)).length;
  let sentiment = "Neutral";
  if (posCount > negCount) sentiment = "Positive";
  else if (negCount > posCount) sentiment = "Negative";

  // Advanced feedback
  let feedback = "";
  if (score > 80 && sentiment === "Positive") {
    feedback = "Outstanding! You covered nearly all key skills and showed a positive attitude.";
  } else if (score > 60) {
    feedback = "Strong response. Good coverage of skills. Try to add more enthusiasm and detail.";
  } else if (score > 40) {
    feedback = "Decent attempt. Some important skills mentioned. Consider elaborating and showing more confidence.";
  } else {
    feedback = "Needs improvement. Try to address more relevant skills and use positive language.";
  }

  // Remove temp file
  import('fs').then(fs => fs.unlinkSync(tempPath));

  res.json({
    transcript,
    keywordsMatched: found,
    score,
    sentiment,
    feedback
  });
});

export const acceptApplication = catchAsyncErrors(async (req, res, next) => {
  const { applicationId } = req.body;
  if (!applicationId) return next(new ErrorHandler("Application ID required", 400));
  const application = await Application.findById(applicationId);
  if (!application) return next(new ErrorHandler("Application not found!", 404));
  if (application.status === "Accepted") return next(new ErrorHandler("Already accepted!", 400));

  // Generate unique Jitsi link
  const room = `snapphire-interview-${application._id}`;
  const jitsiLink = `https://meet.jit.si/${room}`;

  application.status = "Accepted";
  application.interviewLink = jitsiLink;
  await application.save();

  // Send interview email
  const { sendInvitationEmail } = await import("../utils/sendEmail.js");
  const sender = { email: process.env.SMTP_EMAIL, passCode: process.env.SMTP_PASS };
  const data = {
    name: application.name,
    jobTitle: application.jobTitle || "Job Interview",
    link: jitsiLink,
    date: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
  };
  await sendInvitationEmail(
    application.email,
    sender,
    data,
    "interview",
    "Interview Invitation"
  );
  res.status(200).json({ success: true, message: "Applicant accepted and interview email sent!", link: jitsiLink });
});

// Reject Application (Employer)
export const rejectApplication = catchAsyncErrors(async (req, res, next) => {
  const { applicationId } = req.body;
  if (!applicationId) return next(new ErrorHandler("Application ID required", 400));
  const application = await Application.findById(applicationId);
  if (!application) return next(new ErrorHandler("Application not found!", 404));
  if (application.status === "Rejected") return next(new ErrorHandler("Already rejected!", 400));

  application.status = "Rejected";
  await application.save();

  // Send rejection email
  const { sendInvitationEmail } = await import("../utils/sendEmail.js");
  const sender = { email: process.env.SMTP_EMAIL, passCode: process.env.SMTP_PASS };
  const data = {
    name: application.name,
    jobTitle: application.jobTitle || "Job Application"
  };
  await sendInvitationEmail(
    application.email,
    sender,
    data,
    "rejection",
    "Application Update"
  );
  res.status(200).json({ success: true, message: "Rejection email sent to applicant." });
});