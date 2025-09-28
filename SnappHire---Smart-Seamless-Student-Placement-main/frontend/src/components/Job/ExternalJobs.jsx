import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { motion } from "framer-motion";
import { FaBriefcase, FaMapMarkerAlt, FaMoneyBillWave, FaClock, FaExternalLinkAlt, FaLightbulb } from "react-icons/fa";
import { BiSearchAlt } from "react-icons/bi";
import { BsBuilding } from "react-icons/bs";

const ExternalJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useState({
    query: '',
    location: '',
  });
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [userSkills, setUserSkills] = useState([]);
  const [showRecommended, setShowRecommended] = useState(true);
  const [loadingRecommendations, setLoadingRecommendations] = useState(true);

  // Debug log for state changes
  useEffect(() => {
    console.log('[ExternalJobs][STATE] jobs:', jobs);
  }, [jobs]);
  useEffect(() => {
    console.log('[ExternalJobs][STATE] loading:', loading);
  }, [loading]);
  useEffect(() => {
    console.log('[ExternalJobs][STATE] loadingRecommendations:', loadingRecommendations);
  }, [loadingRecommendations]);
  useEffect(() => {
    console.log('[ExternalJobs][STATE] showRecommended:', showRecommended);
  }, [showRecommended]);
  useEffect(() => {
    console.log('[ExternalJobs][STATE] searchPerformed:', searchPerformed);
  }, [searchPerformed]);

  const { isAuthorized, user } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    let timeoutId;
    console.log('[ExternalJobs] useEffect triggered. isAuthorized:', isAuthorized);
    if (!isAuthorized) {
      console.log('[ExternalJobs] Not authorized. Redirecting to /');
      navigateTo("/");
    } else {
      console.log('[ExternalJobs] Fetching user skills...');
      fetchUserSkills();
      // Fallback: stop loading after 10s if stuck
      timeoutId = setTimeout(() => {
        console.log('[ExternalJobs] Fallback timeout reached. Stopping loading.');
        setLoadingRecommendations(false);
      }, 10000);
    }
    return () => clearTimeout(timeoutId);
  }, [isAuthorized, navigateTo]);

  const fetchUserSkills = async () => {
    try {
      console.log('[ExternalJobs] fetchUserSkills: Requesting user profile...');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/user/getuser`,
        { withCredentials: true }
      );
      console.log('[ExternalJobs] fetchUserSkills: Response:', response.data);
      if (response.data.success && response.data.user.technologiesKnown) {
        const skills = response.data.user.technologiesKnown
          .split(',')
          .map(skill => skill.trim())
          .filter(skill => skill !== '');
        console.log('[ExternalJobs] fetchUserSkills: Parsed skills:', skills);
        setUserSkills(skills);
        console.log('[ExternalJobs][STATE] setUserSkills:', skills);
        if (skills.length > 0) {
          await getRecommendedJobs(skills);
        } else {
          setLoadingRecommendations(false);
        }
      } else {
        setLoadingRecommendations(false);
      }
    } catch (error) {
      console.error('[ExternalJobs] Error fetching user skills:', error);
      setLoadingRecommendations(false);
    }
  };

  const getRecommendedJobs = async (skills) => {
    setLoadingRecommendations(true);
    setSearchPerformed(true);
    console.log('[ExternalJobs][STATE] getRecommendedJobs called. loadingRecommendations:', true, 'searchPerformed:', true, 'skills:', skills);
    try {
      const skillQuery = skills.slice(0, 3).join(' OR ');
      console.log('[ExternalJobs] getRecommendedJobs: Querying for skills:', skillQuery);
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/externaljob/getexternaljobs`,
        {
          params: { query: skillQuery },
          withCredentials: true,
        }
      );
      console.log('[ExternalJobs] getRecommendedJobs: Response:', response.data);
      if (response.data.success) {
        setJobs(response.data.jobs);
      } else {
        setError("Failed to fetch recommended jobs");
      }
    } catch (error) {
      console.error('[ExternalJobs] Error fetching recommended jobs:', error);
      setError(error.response?.data?.message || "Failed to fetch recommended jobs");
    } finally {
      setLoadingRecommendations(false);
      setSearchPerformed(true);
      console.log('[ExternalJobs] getRecommendedJobs: Finished. LoadingRecommendations set to false.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const searchJobs = async (e) => {
    if (e) e.preventDefault();
    
    setLoading(true);
    setError(null);
    setSearchPerformed(true);
    setShowRecommended(false);
    
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/externaljob/getexternaljobs`,
        {
          params: searchParams,
          withCredentials: true,
        }
      );
      
      if (response.data.success) {
        setJobs(response.data.jobs);
      } else {
        setError("Failed to fetch jobs");
      }
    } catch (error) {
      console.error("Error fetching external jobs:", error);
      setError(error.response?.data?.message || "Failed to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  const toggleJobView = () => {
    setShowRecommended(!showRecommended);
    if (showRecommended) {
      setLoading(true);
      setJobs([]);
      setSearchPerformed(false);
      setLoading(false);
    } else {
      // Always re-fetch recommended jobs when switching back
      if (userSkills.length > 0) {
        getRecommendedJobs(userSkills);
      } else {
        setLoadingRecommendations(false);
      }
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-16 pt-24">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
            {showRecommended ? "Recommended Jobs For You" : "Explore Global Job Opportunities"}
          </h1>
          <p className="text-gray-600 text-lg mb-4">
            {showRecommended 
              ? "Jobs matching your skills and experience" 
              : "Find opportunities from LinkedIn, Indeed, and more all in one place"}
          </p>
          
          {userSkills.length > 0 && (
            <div className="flex justify-center flex-wrap gap-2 mb-6">
              {userSkills.map((skill, index) => (
                <span 
                  key={index}
                  className="bg-violet-100 text-violet-800 px-3 py-1 rounded-full text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
          
          <button
            onClick={toggleJobView}
            className="mb-8 inline-flex items-center gap-2 px-6 py-2 bg-white border border-violet-300 text-violet-700 rounded-lg hover:bg-violet-50 transition-colors"
          >
            <FaLightbulb className="text-yellow-500" />
            {showRecommended ? "Search All Jobs" : "View Recommended Jobs"}
          </button>
          
          {/* Search Form - Only show when not in recommended view */}
          {!showRecommended && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto mb-16"
            >
              <form 
                onSubmit={searchJobs}
                className="bg-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row gap-4"
              >
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title, Keywords, or Company
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="query"
                      value={searchParams.query}
                      onChange={handleInputChange}
                      placeholder="e.g., Software Developer, Marketing"
                      className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                      required
                    />
                    <BiSearchAlt className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-xl" />
                  </div>
                </div>
                
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="location"
                      value={searchParams.location}
                      onChange={handleInputChange}
                      placeholder="e.g., New York, Remote"
                      className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                    />
                    <FaMapMarkerAlt className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-xl" />
                  </div>
                </div>
                
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full md:w-auto bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-4 px-8 rounded-xl hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap"
                  >
                    Search Jobs
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </motion.div>

        {/* Results Section */}
        <div className="max-w-6xl mx-auto">
          {(loading || loadingRecommendations && showRecommended) ? (
            <div className="flex flex-col justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
              <p className="mt-4 text-gray-600">Finding the best job matches for you...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          ) : (
            <div>
              {showRecommended && userSkills.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl shadow-md">
                  <FaLightbulb className="text-yellow-500 text-4xl mx-auto mb-4" />
                  <h3 className="text-xl text-gray-700 mb-2">No skills found in your profile</h3>
                  <p className="text-gray-500 mb-4">Add skills to your profile to get personalized job recommendations</p>
                  <Link 
                    to="/profile/student" 
                    className="inline-flex items-center px-6 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700"
                  >
                    Update Profile
                  </Link>
                </div>
              ) : searchPerformed && jobs.length === 0 ? (
                <div className="text-center py-16">
                  <h3 className="text-xl text-gray-700 mb-2">No jobs found</h3>
                  <p className="text-gray-500">Try different search terms or update your skills</p>
                </div>
              ) : (
                <>
                  {searchPerformed && (
                    <div className="mb-6">
                      <h2 className="text-2xl font-semibold text-gray-800">
                        {jobs.length} Jobs Found {showRecommended && "Matching Your Skills"}
                      </h2>
                    </div>
                  )}
                  
                  <div className="grid gap-6">
                    {jobs.map((job) => (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.01 }}
                        key={job.id}
                        className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                      >
                        <div className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-start gap-4">
                              {job.companyLogo ? (
                                <img 
                                  src={job.companyLogo} 
                                  alt={job.company} 
                                  className="w-12 h-12 object-contain rounded-lg"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                  <BsBuilding className="text-gray-400 text-xl" />
                                </div>
                              )}
                              
                              <div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                  {job.title}
                                </h2>
                                <div className="flex items-center text-gray-600 gap-4">
                                  <span className="flex items-center">
                                    <BsBuilding className="mr-2" /> {job.company}
                                  </span>
                                  <span className="flex items-center">
                                    <FaMapMarkerAlt className="mr-2" /> {job.location}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-xs bg-indigo-100 text-indigo-800 rounded-full px-3 py-1">
                              {job.source}
                            </div>
                          </div>

                          <div className="mb-4">
                            <p className="text-gray-600 line-clamp-3">
                              {job.description?.replace(/<[^>]*>/g, '') || 'No description available'}
                            </p>
                          </div>

                          <div className="flex justify-between items-center">
                            <div className="flex flex-wrap gap-2">
                              {job.jobType && (
                                <span className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full text-sm transition-colors duration-200">
                                  {job.jobType}
                                </span>
                              )}
                              {job.salary && job.salary !== 'Not specified' && (
                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                                  {job.salary}
                                </span>
                              )}
                              {job.jobPostedAt && (
                                <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                                  Posted: {new Date(job.jobPostedAt).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            
                            <a
                              href={job.jobUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-6 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transform hover:-translate-y-0.5 transition-all duration-300"
                            >
                              Apply <FaExternalLinkAlt className="text-sm" />
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExternalJobs;
