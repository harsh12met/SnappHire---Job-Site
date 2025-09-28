import nodemailer from "nodemailer";

const sendInvitationEmail = async (recipientEmail, sender, data, template = "single", subject = "Registration") => {
    // if (!nodemailer.utils.isEmail(recipientEmail)) {
    //     throw new Error("Invalid email address format");
    // }

    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
            user: sender.email,
            pass: sender.passCode,
        },
    });

    // Get the appropriate email template based on type
    // Enhanced HTML template for interview email
    let emailContent = getEmailTemplate(template, data);
    if (template === 'interview') {
        const interviewDate = data.date;
        emailContent = `
            <div style="font-family: Arial, sans-serif; font-size: 16px; color: #222;">
                <p>Dear <b>${data.name}</b>,</p>
                <p><b>Congratulations!</b> We are pleased to inform you that you have been <b>shortlisted</b> for the next round of interviews for the position of <b>${data.jobTitle}</b> at our company.</p>
                <h3 style="margin-bottom: 5px;">Interview Details:</h3>
                <ul style="margin-top: 0;">
                    <li><b>Date & Time:</b> ${interviewDate}</li>
                    <li><b>Mode:</b> Online (Jitsi Meet)</li>
                    <li><b>Interview Link:</b> <a href="${data.link}" target="_blank">Join Interview</a></li>
                </ul>
                <p>The interview will be conducted virtually via Jitsi Meet. Please join the meeting using the above link at the scheduled time. Ensure you have a stable internet connection, a quiet environment, and your camera/microphone ready.</p>
                <p>The interview will consist of both technical and HR rounds. You may be asked to introduce yourself, discuss your resume, and answer scenario-based questions.</p>
                <p>If you have any questions or require rescheduling, please reply to this email at your earliest convenience.</p>
                <p>We look forward to meeting you!</p>
                <p style="margin-top: 24px;">Best regards,<br/><b>Placement Team</b></p>
            </div>
        `;
    }

    try {
        // Generate plain text fallback string for email
        let plainText;
        if (template === 'interview') {
            // Calculate interview date: 3 days from now
            const interviewDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
            const formattedDate = interviewDate.toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' });
            // Update data object for HTML template
            data.date = formattedDate;
            data.link = data.link;
            plainText = `Subject: Interview Invitation for ${data.jobTitle}\n\nDear ${data.name},\n\nCongratulations! We are pleased to inform you that you have been shortlisted for the next round of interviews for the position of ${data.jobTitle} at our company.\n\nInterview Details:\n- Date & Time: ${formattedDate}\n- Mode: Online (Jitsi Meet)\n- Interview Link: ${data.link}\n\nThe interview will be conducted virtually via Jitsi Meet. Please join the meeting using the above link at the scheduled time. Ensure you have a stable internet connection, a quiet environment, and your camera/microphone ready.\n\nThe interview will consist of both technical and HR rounds. You may be asked to introduce yourself, discuss your resume, and answer scenario-based questions.\n\nIf you have any questions or require rescheduling, please reply to this email at your earliest convenience.\n\nWe look forward to meeting you!\n\nBest regards,\nPlacement Team`;
        } else if (template === 'rejection') {
            plainText = `Dear ${data.name},\nThank you for applying for ${data.jobTitle}.\nWe regret to inform you that you were not selected for the next stage. We wish you the best in your job search!`;
        } else if (typeof data === 'string') {
            plainText = data;
        } else {
            plainText = JSON.stringify(data, null, 2);
        }
        const info = await transporter.sendMail({
            from: `"Placement Portal" <${sender.email}>`,
            to: recipientEmail,
            subject: getEmailSubject(subject, template),
            text: plainText, // Always a string
            html: emailContent, // HTML email content
        });
        console.log("Message sent: %s", info.messageId);
        return info;
    } catch (error) {
        console.error("Error sending email:", error);
        throw new Error("Error sending email");
    }
};

// Function to get appropriate subject line based on template type
const getEmailSubject = (subject, template) => {
    switch (template) {
        case "single":
            return "Invitation to Join the Placement Portal";
        case "interview":
            return subject || "Your Virtual Interview Invitation";
        case "rejection":
            return subject || "Update on Your Application";
        case "bulk":
            return "Join Our Placement Portal - Invitation";
        case "special":
            return "Special VIP Invitation - Exclusive Access to Placement Portal";
        default:
            return subject;
    }
};

// Function to generate HTML email templates
const getEmailTemplate = (template, data) => {
    const registrationUrl = `${process.env.FRONTEND_URL}/register/student`;
    const currentYear = new Date().getFullYear();
    
    // Base styles for all email templates
    const baseStyles = `
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f7fa; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4f46e5; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 24px; }
        .content { background-color: #ffffff; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); }
        .button { display: inline-block; background-color: #4f46e5; color: white; text-decoration: none; padding: 12px 30px; border-radius: 4px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #718096; font-size: 12px; }
    `;

    switch (template) {
        case "single":
            return `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Invitation to Join Placement Portal</title>
                    <style>${baseStyles}</style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Placement Portal</h1>
                        </div>
                        <div class="content">
                            <h2>You're Invited!</h2>
                            <p>Hello,</p>
                            <p>You have been personally invited to join our Placement Portal - the premier platform for connecting talented students with amazing career opportunities.</p>
                            <p>Our platform offers:</p>
                            <ul>
                                <li>Exclusive job postings from top companies</li>
                                <li>Personalized company matching</li>
                                <li>Resume building tools</li>
                                <li>Interview preparation resources</li>
                            </ul>
                            <p>Click the button below to create your account and get started:</p>
                            <div style="text-align: center;">
                                <a href="${registrationUrl}" class="button">Register Now</a>
                            </div>
                            <p>This invitation link will expire in 7 days.</p>
                            <p>If you have any questions, please don't hesitate to contact us by replying to this email.</p>
                            <p>Best regards,<br>The Placement Portal Team</p>
                        </div>
                        <div class="footer">
                            <p>&copy; ${currentYear} Placement Portal. All rights reserved.</p>
                            <p>This email was sent to you because a teacher invited you to the platform.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;
            
        case "bulk":
            return `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Join Our Placement Portal</title>
                    <style>${baseStyles}</style>
                </head>
                <body>
                    <div class="container">
                        <div class="header" style="background-color: #3b82f6;">
                            <h1>Placement Portal</h1>
                        </div>
                        <div class="content">
                            <h2>Join Our Placement Community</h2>
                            <p>Hello,</p>
                            <p>You have been selected to join our Placement Portal, where student success is our top priority.</p>
                            <p>By registering, you'll get access to:</p>
                            <ul>
                                <li>Career opportunities with leading employers</li>
                                <li>Placement drive notifications</li>
                                <li>Skill development resources</li>
                                <li>Networking with industry professionals</li>
                            </ul>
                            <div style="text-align: center;">
                                <a href="${registrationUrl}" class="button" style="background-color: #3b82f6;">Register Today</a>
                            </div>
                            <p>We look forward to supporting your career journey!</p>
                            <p>Best wishes,<br>The Placement Team</p>
                        </div>
                        <div class="footer">
                            <p>&copy; ${currentYear} Placement Portal. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;
            
        case "special":
            return `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>VIP Invitation - Placement Portal</title>
                    <style>
                        ${baseStyles}
                        .header { background: linear-gradient(135deg, #f59e0b, #d97706); }
                        .special-badge { background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 4px; padding: 10px; margin: 15px 0; text-align: center; }
                        .special-badge h3 { color: #92400e; margin: 0 0 5px 0; }
                        .special-badge p { color: #92400e; margin: 0; }
                        .button { background: linear-gradient(135deg, #f59e0b, #d97706); }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>VIP Access: Placement Portal</h1>
                        </div>
                        <div class="content">
                            <h2>Exclusive VIP Invitation</h2>
                            <div class="special-badge">
                                <h3>🌟 VIP STATUS GRANTED 🌟</h3>
                                <p>You've been selected for premium access</p>
                            </div>
                            <p>Dear Future Leader,</p>
                            <p>We are delighted to extend this <strong>exclusive VIP invitation</strong> to you for our Placement Portal. Based on your exceptional profile and potential, you have been personally selected for this special opportunity.</p>
                            <p>As a VIP member, you'll receive:</p>
                            <ul>
                                <li><strong>Priority access</strong> to placement opportunities</li>
                                <li><strong>One-on-one mentoring</strong> with industry experts</li>
                                <li><strong>Advanced notice</strong> of upcoming recruitment drives</li>
                                <li><strong>Exclusive workshops</strong> not available to regular members</li>
                                <li><strong>Premium profile visibility</strong> to partnered companies</li>
                            </ul>
                            <div style="text-align: center;">
                                <a href="${registrationUrl}" class="button">Activate VIP Membership</a>
                            </div>
                            <p>This exclusive invitation expires in 5 days. Register now to secure your VIP benefits.</p>
                            <p>We look forward to being part of your success story.</p>
                            <p>With highest regards,<br>The Executive Placement Team</p>
                        </div>
                        <div class="footer">
                            <p>&copy; ${currentYear} Placement Portal - VIP Program. All rights reserved.</p>
                            <p>This is a personalized invitation. Please do not share your VIP registration link.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;
            
        default:
            return `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Invitation to Placement Portal</title>
                    <style>${baseStyles}</style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Placement Portal</h1>
                        </div>
                        <div class="content">
                            <h2>Welcome to Placement Portal</h2>
                            <p>Hello,</p>
                            <p>You've been invited to register for our Placement Portal.</p>
                            <div style="text-align: center;">
                                <a href="${registrationUrl}" class="button">Register Now</a>
                            </div>
                            <p>Best regards,<br>The Placement Portal Team</p>
                        </div>
                        <div class="footer">
                            <p>&copy; ${currentYear} Placement Portal. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;
    }
};

export { sendInvitationEmail };
