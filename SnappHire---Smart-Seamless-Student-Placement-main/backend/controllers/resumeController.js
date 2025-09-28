import { catchAsyncErrors } from '../middlewares/catchAsyncError.js';
import ErrorHandler from '../middlewares/error.js';
import axios from 'axios';
import fs from 'fs';
import { User } from '../models/userSchema.js';

// Parse and analyze resume using Affinda API
export const analyzeResume = catchAsyncErrors(async (req, res, next) => {
  try {
    if (!req.files || !req.files.resume) {
      return next(new ErrorHandler('Please upload a resume file', 400));
    }

    const resumeFile = req.files.resume;
    // Read buffer from temp file (express-fileupload + useTempFiles: true)
    let resumeBuffer;
    try {
      resumeBuffer = fs.readFileSync(resumeFile.tempFilePath);
    } catch (err) {
      return next(new ErrorHandler('Failed to read uploaded file', 500));
    }
    // Debug: log file info
    console.log('Resume file info:', {
      name: resumeFile.name,
      mimetype: resumeFile.mimetype,
      size: resumeFile.size,
      bufferLength: resumeBuffer.length
    });
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    
    // Validate file type
    if (!allowedTypes.includes(resumeFile.mimetype)) {
      return next(new ErrorHandler('Invalid file type. Please upload a PDF or Word document', 400));
    }

    // --- Affinda API integration ---
    const FormData = (await import('form-data')).default;
    const formData = new FormData();
    // Use Buffer directly for file upload (fixes Affinda/combined-stream bug)
    formData.append('file', resumeBuffer, {
      filename: resumeFile.name,
      contentType: resumeFile.mimetype,
      knownLength: resumeFile.size
    });
    // Debug: check buffer length
    console.log('Buffer length:', resumeBuffer.length);

    let affindaRes;
    try {
      affindaRes = await axios.post(
        'https://api.affinda.com/v2/resumes',
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            'Authorization': `Bearer ${process.env.AFFINDA_API_KEY}`,
          },
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
        }
      );
    } catch (affindaErr) {
      // Log and return Affinda error details
      console.error('Affinda API error:', affindaErr?.response?.data || affindaErr.message);
      return next(new ErrorHandler(
        'Resume analysis failed: ' + (affindaErr?.response?.data?.errors?.map(e => e.message).join('; ') || affindaErr.message),
        400
      ));
    }

    const parsedData = affindaRes.data.data;
    // Extract skills
    const parsedSkills = (parsedData.skills || []).map(skill => skill.name).filter(Boolean);
    // Extract sections for suggestions
    const hasEducation = parsedData.education && parsedData.education.length > 0;
    const hasExperience = parsedData.workExperience && parsedData.workExperience.length > 0;
    const hasContact = parsedData.phoneNumbers && parsedData.phoneNumbers.length > 0;

    // Calculate ATS score (simple heuristic)
    let atsScore = 0;
    if (parsedSkills.length > 0) atsScore += 40;
    if (hasEducation) atsScore += 20;
    if (hasExperience) atsScore += 30;
    if (hasContact) atsScore += 10;
    atsScore = Math.min(100, atsScore);

    // Suggestions
    const improvementSuggestions = [];
    if (!hasEducation) improvementSuggestions.push('Add an Education section.');
    if (!hasExperience) improvementSuggestions.push('Add Work Experience to your resume.');
    if (!hasContact) improvementSuggestions.push('Add your contact information.');
    if (parsedSkills.length < 5) improvementSuggestions.push('Add more technical or job-relevant skills.');
    if (atsScore < 80) improvementSuggestions.push('Use more industry-specific keywords and improve formatting.');

    // Update user profile with skills if empty
    if (req.user) {
      if (!req.user.technologiesKnown || req.user.technologiesKnown.trim() === '') {
        await User.findByIdAndUpdate(
          req.user._id,
          { technologiesKnown: parsedSkills.join(', ') },
          { new: true, runValidators: true }
        );
      }
    }

    return res.status(200).json({
      success: true,
      fileName: resumeFile.name,
      atsScore,
      parsedSkills,
      improvementSuggestions,
      message: 'Resume analyzed successfully'
    });

  } catch (error) {
    console.error('Resume analysis error:', error);
    return next(new ErrorHandler('Failed to analyze resume', 500));
  }
});

// Get job recommendations based on resume skills
export const getResumeJobRecommendations = catchAsyncErrors(async (req, res, next) => {
  try {
    const { skills } = req.body;
    
    if (!skills || !Array.isArray(skills) || skills.length === 0) {
      return next(new ErrorHandler('No skills provided for job recommendations', 400));
    }
    
    // Hardcode the job search query for debugging
    const skillQuery = 'JavaScript Developer';
    console.log('[Job Recommendation] Extracted skills:', skills);
    console.log('[Job Recommendation] Hardcoded skill query for debug:', skillQuery);
    const options = {
      method: 'GET',
      url: 'https://jsearch.p.rapidapi.com/search',
      params: {
        query: skillQuery,
        page: '1',
        num_pages: '1'
      },
      headers: {
        'X-RapidAPI-Key': process.env.RAPID_API_KEY,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
      }
    };
    try {
      console.log('[Job Recommendation] Making API request to JSearch...');
      const response = await axios.request(options);
      if (!response.data || response.data.status !== 'OK' || !response.data.data) {
        console.error('[Job Recommendation] Invalid API response format:', response.data);
        throw new Error('Invalid response format from job search API');
      }
      console.log(`[Job Recommendation] Received ${response.data.data.length} jobs from API`);
      const jobs = response.data.data.map(job => ({
        id: job.job_id,
        title: job.job_title,
        company: job.employer_name,
        location: job.job_city ? `${job.job_city}${job.job_country ? `, ${job.job_country}` : ''}` : job.job_country || 'Remote',
        description: job.job_description || 'No description provided',
        salary: job.job_min_salary || job.job_salary || 'Not specified',
        jobUrl: job.job_apply_link || job.job_google_link,
        companyLogo: job.employer_logo,
        jobPostedAt: job.job_posted_at_datetime_utc,
        jobType: job.job_employment_type || 'Not specified',
        source: job.job_publisher || 'External Source'
      }));
      return res.status(200).json({
        success: true,
        count: jobs.length,
        jobs
      });
    } catch (apiError) {
      console.error('[Job Recommendation] JSearch API error:', apiError.message);
      if (apiError.response) {
        console.error('[Job Recommendation] Response status:', apiError.response.status);
        console.error('[Job Recommendation] Response data:', apiError.response.data);
      }
      // Return mock jobs if API fails
      console.log('[Job Recommendation] Returning mock data for demonstration');
      return res.status(200).json({
        success: true,
        count: 5,
        jobs: [
          {
            id: "mock-job-1",
            title: "Software Developer",
            company: "Tech Innovations Inc",
            location: "Remote, US",
            description: "We're looking for a skilled software developer to join our team. Experience with React, Node.js, and cloud technologies is preferred. This role offers competitive compensation and flexible work arrangements.",
            salary: "$80,000 - $120,000",
            jobUrl: "https://example.com/job/1",
            companyLogo: "https://logo.clearbit.com/microsoft.com",
            jobPostedAt: new Date().toISOString(),
            jobType: "Full-time",
            source: "Mock Source"
          },
          {
            id: "mock-job-2",
            title: "Frontend Engineer",
            company: "Global Systems Ltd",
            location: "New York, NY",
            description: "Join our frontend team building responsive web applications. Ideal candidates have experience with modern JavaScript frameworks and a passion for user experience design.",
            salary: "$90,000 - $130,000",
            jobUrl: "https://example.com/job/2",
            companyLogo: "https://logo.clearbit.com/google.com",
            jobPostedAt: new Date().toISOString(),
            jobType: "Full-time",
            source: "Mock Source"
          },
          {
            id: "mock-job-3",
            title: "DevOps Engineer",
            company: "Cloud Solutions",
            location: "Seattle, WA",
            description: "Looking for a DevOps engineer to help automate our infrastructure. Experience with AWS, Kubernetes, and CI/CD pipelines is required.",
            salary: "$110,000 - $140,000",
            jobUrl: "https://example.com/job/3",
            companyLogo: "https://logo.clearbit.com/amazon.com",
            jobPostedAt: new Date().toISOString(),
            jobType: "Full-time",
            source: "Mock Source"
          },
          {
            id: "mock-job-4",
            title: "Data Scientist",
            company: "Analytics Pro",
            location: "San Francisco, CA",
            description: "Join our data science team working on cutting-edge machine learning models. PhD in Statistics, Computer Science, or related field preferred.",
            salary: "$120,000 - $160,000",
            jobUrl: "https://example.com/job/4",
            companyLogo: "https://logo.clearbit.com/facebook.com",
            jobPostedAt: new Date().toISOString(),
            jobType: "Full-time",
            source: "Mock Source"
          },
          {
            id: "mock-job-5",
            title: "Mobile Developer (iOS/Android)",
            company: "AppWorks Studio",
            location: "Austin, TX",
            description: "Seeking an experienced mobile developer comfortable with both iOS and Android platforms. Knowledge of Swift, Kotlin, and React Native is beneficial.",
            salary: "$85,000 - $125,000",
            jobUrl: "https://example.com/job/5",
            companyLogo: "https://logo.clearbit.com/apple.com",
            jobPostedAt: new Date().toISOString(),
            jobType: "Full-time",
            source: "Mock Source"
          }
        ],
        fallback: true
      });
    }
    
  } catch (error) {
    console.error('Resume job recommendations error:', error);
    return next(new ErrorHandler('Failed to get job recommendations', 500));
  }
});

// Helper function to generate mock jobs based on skills
function generateMockJobsForSkills(skills) {
  const companies = [
    { name: 'Tech Innovations', logo: 'https://logo.clearbit.com/microsoft.com' },
    { name: 'Global Systems', logo: 'https://logo.clearbit.com/google.com' },
    { name: 'Cloud Solutions', logo: 'https://logo.clearbit.com/amazon.com' },
    { name: 'Digital Frontiers', logo: 'https://logo.clearbit.com/apple.com' },
    { name: 'Future Technologies', logo: 'https://logo.clearbit.com/ibm.com' }
  ];
  
  const locations = [
    'Remote', 'New York, NY', 'San Francisco, CA', 'Austin, TX', 'Seattle, WA', 
    'Boston, MA', 'Chicago, IL', 'Los Angeles, CA', 'Denver, CO', 'Atlanta, GA'
  ];
  
  const jobTypes = ['Full-time', 'Contract', 'Part-time', 'Internship'];
  
  const salaryRanges = [
    '$70,000 - $90,000',
    '$80,000 - $120,000', 
    '$90,000 - $130,000',
    '$100,000 - $150,000',
    '$120,000 - $180,000'
  ];
  
  // Generate job titles based on provided skills
  const jobTitles = {
    'JavaScript': ['Frontend Developer', 'JavaScript Engineer', 'React Developer', 'Full Stack Developer'],
    'React': ['React Developer', 'Frontend Engineer', 'UI Developer', 'Web Application Developer'],
    'Node.js': ['Backend Developer', 'Node.js Engineer', 'Full Stack Developer', 'API Developer'],
    'Python': ['Python Developer', 'Data Scientist', 'Backend Engineer', 'Machine Learning Engineer'],
    'Java': ['Java Developer', 'Backend Engineer', 'Software Engineer', 'Enterprise Developer'],
    'C#': ['.NET Developer', 'C# Engineer', 'Full Stack .NET Developer', 'Software Engineer'],
    'PHP': ['PHP Developer', 'Web Developer', 'Backend Engineer', 'CMS Developer'],
    'SQL': ['Database Developer', 'Data Analyst', 'SQL Developer', 'Data Engineer'],
    'NoSQL': ['NoSQL Developer', 'Database Engineer', 'Backend Developer', 'Data Engineer'],
    'MongoDB': ['MongoDB Developer', 'NoSQL Engineer', 'Backend Developer', 'MERN Stack Developer'],
    'AWS': ['Cloud Engineer', 'DevOps Engineer', 'Solutions Architect', 'AWS Developer'],
    'Docker': ['DevOps Engineer', 'Container Specialist', 'Cloud Engineer', 'Infrastructure Developer'],
    'Kubernetes': ['Kubernetes Engineer', 'Cloud Native Developer', 'DevOps Specialist', 'Container Orchestration Engineer'],
    'Git': ['Software Engineer', 'Developer', 'Version Control Specialist', 'Technical Lead'],
    'CI/CD': ['DevOps Engineer', 'CI/CD Specialist', 'Build Engineer', 'Release Manager'],
    'HTML': ['Frontend Developer', 'Web Developer', 'UI Engineer', 'Frontend Engineer'],
    'CSS': ['UI Developer', 'Frontend Developer', 'Web Designer', 'CSS Specialist'],
    'Sass': ['Frontend Developer', 'UI Engineer', 'Web Designer', 'CSS Preprocessor Specialist'],
    'Redux': ['React Developer', 'Frontend Engineer', 'State Management Specialist', 'JavaScript Developer'],
    'TypeScript': ['TypeScript Developer', 'Frontend Engineer', 'Full Stack Developer', 'Angular Developer'],
    'Angular': ['Angular Developer', 'Frontend Engineer', 'JavaScript Developer', 'UI Developer'],
    'Vue.js': ['Vue.js Developer', 'Frontend Engineer', 'JavaScript Developer', 'UI Developer'],
    'Express': ['Node.js Developer', 'Backend Engineer', 'Full Stack Developer', 'API Developer'],
    'Django': ['Python Developer', 'Backend Engineer', 'Django Specialist', 'Web Developer'],
    'Flask': ['Python Developer', 'Backend Engineer', 'Flask Developer', 'API Developer'],
    'Spring': ['Java Developer', 'Spring Framework Engineer', 'Backend Developer', 'Enterprise Developer'],
    'Ruby': ['Ruby Developer', 'Rails Engineer', 'Full Stack Developer', 'Web Application Developer'],
    'Rails': ['Ruby on Rails Developer', 'Full Stack Developer', 'Web Developer', 'Backend Engineer'],
    'Agile': ['Scrum Master', 'Agile Coach', 'Project Manager', 'Product Owner'],
    'UI/UX': ['UI/UX Designer', 'User Experience Designer', 'Product Designer', 'Interaction Designer'],
    'Data Analysis': ['Data Analyst', 'Business Intelligence Analyst', 'Data Scientist', 'Analytics Engineer'],
    'Machine Learning': ['Machine Learning Engineer', 'AI Developer', 'Data Scientist', 'Research Engineer'],
    'TensorFlow': ['Machine Learning Engineer', 'AI Developer', 'Deep Learning Specialist', 'TensorFlow Engineer'],
    'PyTorch': ['PyTorch Developer', 'Machine Learning Engineer', 'Deep Learning Specialist', 'AI Engineer']
  };
  
  // Generate random jobs based on the skills
  const jobs = [];
  const usedTitles = new Set();
  
  // For each skill, generate 1-2 job titles
  skills.forEach(skill => {
    // Get appropriate job titles for this skill
    const titles = jobTitles[skill] || ['Software Developer', 'Engineer', 'Technical Specialist'];
    
    // Generate 1-2 jobs for this skill
    const numJobs = Math.floor(Math.random() * 2) + 1;
    
    for (let i = 0; i < numJobs; i++) {
      // Pick a random title relevant to this skill
      let title = titles[Math.floor(Math.random() * titles.length)];
      
      // Ensure we don't duplicate job titles
      if (usedTitles.has(title)) {
        // Try another title
        title = titles[(Math.floor(Math.random() * titles.length) + 1) % titles.length];
        if (usedTitles.has(title)) {
          // If still duplicate, add a modifier
          title = `Senior ${title}`;
        }
      }
      
      usedTitles.add(title);
      
      // Pick random company, location, and other job details
      const company = companies[Math.floor(Math.random() * companies.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const jobType = jobTypes[Math.floor(Math.random() * jobTypes.length)];
      const salary = salaryRanges[Math.floor(Math.random() * salaryRanges.length)];
      
      // Generate the job posting date (within the last 30 days)
      const daysAgo = Math.floor(Math.random() * 30);
      const postedDate = new Date();
      postedDate.setDate(postedDate.getDate() - daysAgo);
      
      // Create job description that highlights the skill
      const description = `We are looking for a talented ${title} with strong ${skill} expertise. The ideal candidate will have experience building scalable applications and collaborating in a team environment. In this role, you will design, develop, and maintain applications using ${skill} and related technologies.`;
      
      // Add this job to the list
      jobs.push({
        id: `mock-${skill}-${i}-${Date.now()}`,
        title,
        company: company.name,
        location,
        description,
        salary,
        jobUrl: 'https://example.com/job/apply',
        companyLogo: company.logo,
        jobPostedAt: postedDate.toISOString(),
        jobType,
        source: 'Mock Recommendation',
        matchedSkill: skill
      });
    }
  });
  
  // Limit to 8 jobs maximum
  return jobs.slice(0, 8);
}
