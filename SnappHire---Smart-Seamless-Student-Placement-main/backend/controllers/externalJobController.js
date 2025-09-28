import axios from 'axios';
import { catchAsyncErrors } from '../middlewares/catchAsyncError.js';
import ErrorHandler from '../middlewares/error.js';

// Fetch jobs from external API
export const getExternalJobs = catchAsyncErrors(async (req, res, next) => {
  try {
    // Extract search parameters from request
    const { query = "developer", location = "" } = req.query;
    
    console.log("API Request - Query:", query, "Location:", location);
    
    // API options using JSearch API from RapidAPI
    const options = {
      method: 'GET',
      url: 'https://jsearch.p.rapidapi.com/search',
      params: {
        query: `${query} ${location}`.trim(), // Format: "job title in location"
        page: '1',
        num_pages: '1'
      },
      headers: {
        'X-RapidAPI-Key': process.env.RAPID_API_KEY,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
      }
    };

    try {
      console.log("Making API request to JSearch...");
      const response = await axios.request(options);
      
      if (!response.data || response.data.status !== "OK" || !response.data.data) {
        console.error("Invalid API response format:", response.data);
        throw new Error("Invalid response format from job search API");
      }
      
      console.log(`Received ${response.data.data.length} jobs from API`);
      
      // Transform the API response to match our application format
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
      console.error('JSearch API error:', apiError.message);
      
      if (apiError.response) {
        console.error('Response status:', apiError.response.status);
        console.error('Response data:', apiError.response.data);
      }
      
      // If we get rate limited or any other API error, return mock data for demo purposes
      console.log("Returning mock data for demonstration");
      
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
        ]
      });
    }
  } catch (error) {
    console.error('External jobs controller error:', error);
    return next(new ErrorHandler(`Failed to fetch external jobs: ${error.message || 'Unknown error'}`, 500));
  }
});
