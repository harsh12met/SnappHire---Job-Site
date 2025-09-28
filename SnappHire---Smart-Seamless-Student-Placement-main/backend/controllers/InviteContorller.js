import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import nodemailer from "nodemailer";
import { sendInvitationEmail } from "../utils/sendEmail.js";

export const InviteContorller = catchAsyncErrors(async (req, res, next) => {
  const { email, template = "single", subject } = req.body;
  const user = req.user;
  
  // Create registration URL
  const registrationUrl = `${process.env.FRONTEND_URL}/register/student`;
  
  // Generate message content based on template type
  const data = `Click here for registration in the placement portal: ${registrationUrl}`;
  
  try {
    const emailInfo = await sendInvitationEmail(
      email, 
      user, 
      data, 
      template, 
      subject
    );
    
    if(emailInfo) {
      console.log("Email sent successfully with ID:", emailInfo.messageId);
      return res.status(201).json({
        success: true,
        message: "Invitation sent successfully",
        data: emailInfo
      });
    }
  } catch (error) {
    console.error("Error sending invitation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send invitation. Please try again."
    });
  }
});

// Special invitation controller for VIP students
export const specialInviteController = catchAsyncErrors(async (req, res, next) => {
  const { email, template = "special", subject } = req.body;
  const user = req.user;
  
  // Create registration URL
  const registrationUrl = `${process.env.FRONTEND_URL}/register/student`;
  
  // Generate message content for special invites
  const data = `You've been specially invited to register for the placement portal: ${registrationUrl}`;
  
  try {
    const emailInfo = await sendInvitationEmail(
      email, 
      user, 
      data, 
      template, 
      subject
    );
    
    if(emailInfo) {
      console.log("Special invitation sent with ID:", emailInfo.messageId);
      return res.status(201).json({
        success: true,
        message: "Special invitation sent successfully",
        data: emailInfo
      });
    }
  } catch (error) {
    console.error("Error sending special invitation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send special invitation. Please try again."
    });
  }
});
