import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { Context } from '../../main';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUpload, FaBriefcase, FaCheckCircle, FaExclamationTriangle, FaChartLine, FaSpinner, FaFileAlt, FaExternalLinkAlt } from 'react-icons/fa';

const ResumeAnalyzer = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);

  const { isAuthorized } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized) {
      navigateTo('/login');
    }
  }, [isAuthorized, navigateTo]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    setError(null);
    // Reset previous analysis
    setAnalysisResult(null);
    setRecommendedJobs([]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'application/pdf' || 
                 file.type === 'application/msword' || 
                 file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')) {
      setSelectedFile(file);
      setError(null);
      // Reset previous analysis
      setAnalysisResult(null);
      setRecommendedJobs([]);
    } else {
      setError('Please upload a PDF or Word document');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file to upload');
      return;
    }

    // Validate file type
    if (selectedFile.type !== 'application/pdf' && 
        selectedFile.type !== 'application/msword' && 
        selectedFile.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      setError('Please upload a PDF or Word document');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    // Simulate progress
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += 5;
      if (progress > 90) {
        clearInterval(progressInterval);
        progress = 90; // Keep at 90% until actual completion
      }
      setUploadProgress(progress);
    }, 200);

    try {
      const formData = new FormData();
      formData.append('resume', selectedFile);

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/v1/resume/analyze`, 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          withCredentials: true,
        }
      );

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.data.success) {
        setAnalysisResult(response.data);
        fetchRecommendedJobs(response.data.parsedSkills);
      } else {
        setError('Failed to analyze the resume');
      }
    } catch (error) {
      clearInterval(progressInterval);
      console.error('Resume upload error:', error);
      setError(error.response?.data?.message || 'Failed to analyze the resume');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fetchRecommendedJobs = async (skills) => {
    if (!skills || skills.length === 0) return;
    
    setJobsLoading(true);
    
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/v1/resume/recommendations`, 
        { skills },
        { withCredentials: true }
      );
      
      if (response.data.success) {
        setRecommendedJobs(response.data.jobs);
      }
    } catch (error) {
      console.error('Error fetching job recommendations:', error);
    } finally {
      setJobsLoading(false);
    }
  };

  const getScoreColorClass = (score) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 80) return 'text-blue-500';
    if (score >= 70) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreDescription = (score) => {
    if (score >= 90) return 'Excellent - Your resume is highly ATS-optimized';
    if (score >= 80) return 'Good - Your resume performs well against ATS systems';
    if (score >= 70) return 'Average - Some improvements could help your resume stand out';
    return 'Needs Improvement - Consider updating your resume format and content';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8 px-2 md:px-6 pt-28">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-3 text-violet-700 drop-shadow-lg bg-white bg-opacity-80 rounded-lg px-4 py-2 inline-block border border-violet-200">
            Resume ATS Analyzer
          </h1>
          <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto">
            Upload your resume to check its ATS compatibility score, get personalized improvement suggestions, and discover jobs matching your skills.
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Upload Section */}
          {!analysisResult && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-xl p-6 flex-1 min-w-0"
            >
              <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                <FaFileAlt className="mr-3 text-violet-500" />
                Upload Your Resume
              </h2>

              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`border-2 border-dashed ${
                  error ? 'border-red-300' : 'border-violet-300'
                } rounded-lg p-8 text-center hover:border-violet-500 transition-colors duration-300`}
              >
                <FaUpload className="mx-auto text-4xl text-violet-400 mb-4" />
                <p className="text-gray-600 mb-4">
                  Drag and drop your resume here, or click to browse
                </p>
                <input
                  type="file"
                  id="resumeFile"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  onClick={() => document.getElementById('resumeFile').click()}
                  className="bg-violet-600 text-white py-2 px-6 rounded-lg hover:bg-violet-700 transition-colors duration-300"
                >
                  Browse Files
                </button>
                {selectedFile && (
                  <p className="mt-4 text-green-600 flex items-center justify-center">
                    <FaCheckCircle className="mr-2" />
                    {selectedFile.name}
                  </p>
                )}
                {error && (
                  <p className="mt-4 text-red-500 flex items-center justify-center">
                    <FaExclamationTriangle className="mr-2" />
                    {error}
                  </p>
                )}
              </div>

              <button
                onClick={handleSubmit}
                disabled={!selectedFile || isAnalyzing}
                className={`w-full mt-6 py-3 rounded-lg flex items-center justify-center ${
                  !selectedFile || isAnalyzing
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:shadow-lg transition-all duration-300'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Analyzing Resume...
                  </>
                ) : (
                  <>
                    <FaChartLine className="mr-2" />
                    Analyze Resume
                  </>
                )}
              </button>

              {isAnalyzing && (
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-violet-600 h-2 rounded-full"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-center text-gray-600 mt-2">
                    {uploadProgress}% - Analyzing your resume...
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`bg-white rounded-xl shadow-lg p-6 ${
              !analysisResult && 'flex items-center justify-center'
            }`}
          >
            {analysisResult ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center justify-between">
                  Analysis Results
                  <button
                    className="ml-4 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg shadow hover:bg-violet-700 transition-all duration-300 text-base"
                    onClick={() => {
                      setSelectedFile(null);
                      setAnalysisResult(null);
                      setRecommendedJobs([]);
                      setError(null);
                      setUploadProgress(0);
                    }}
                  >
                    Scan Again
                  </button>
                </h2>
                {/* ATS Score */}
                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-3 text-gray-700">ATS Compatibility Score</h3>
                  <div className="flex items-center gap-4">
                    <div className={`text-5xl font-bold ${getScoreColorClass(analysisResult.atsScore)}`}>
                      {analysisResult.atsScore}%
                    </div>
                    <div className="flex-1">
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full ${
                            analysisResult.atsScore >= 90 ? 'bg-green-500' :
                            analysisResult.atsScore >= 80 ? 'bg-blue-500' :
                            analysisResult.atsScore >= 70 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${analysisResult.atsScore}%` }}
                        ></div>
                      </div>
                      <p className="mt-2 text-gray-600">
                        {getScoreDescription(analysisResult.atsScore)}
                      </p>
                    </div>
                  </div>
                </div>
                {/* Skills */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3 text-gray-700">Detected Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.parsedSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                {/* Improvement Suggestions */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-gray-700">Suggested Improvements</h3>
                  {analysisResult.improvementSuggestions.length === 0 ? (
                    <div className="flex items-center text-green-600 bg-green-50 rounded-lg px-4 py-3">
                      <FaCheckCircle className="mr-2" />
                      <span>No improvements needed! Your resume is in great shape.</span>
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {analysisResult.improvementSuggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start">
                          <FaExclamationTriangle className="text-yellow-500 mt-1 mr-2 flex-shrink-0" />
                          <span className="text-gray-700">{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="text-center text-gray-500 p-8">
                <FaFileAlt className="mx-auto text-5xl text-gray-300 mb-4" />
                <p>Upload your resume to see the analysis results</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Job Recommendations Section */}
        {analysisResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
              <FaBriefcase className="mr-3 text-violet-500" />
              Recommended Jobs Based on Your Skills
            </h2>

            {jobsLoading ? (
              <div className="flex justify-center items-center py-12">
                <FaSpinner className="animate-spin text-3xl text-violet-500" />
                <p className="ml-3 text-gray-600">Finding the best job matches for you...</p>
              </div>
            ) : recommendedJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recommendedJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col gap-3 text-[15px] font-normal"
                    style={{ fontFamily: 'inherit' }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {job.companyLogo ? (
                        <img
                          src={job.companyLogo}
                          alt={job.company}
                          className="w-10 h-10 object-contain rounded-xl border border-gray-200 bg-white"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200">
                          <span className="text-gray-400 text-lg font-semibold">{job.company.charAt(0)}</span>
                        </div>
                      )}
                      <div className="flex flex-col">
                        <h3 className="font-semibold text-base text-gray-900 leading-tight mb-0.5">{job.title}</h3>
                        <span className="text-gray-500 text-xs">{job.company} • {job.location}</span>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm line-clamp-3 mb-1">{job.description}</p>

                    <div className="flex items-center justify-between mt-auto pt-2">
                      <span className="text-xs text-green-600 font-medium bg-green-50 rounded px-2 py-0.5">
                        {job.salary || 'Salary not disclosed'}
                      </span>
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-3 py-1 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-medium hover:from-violet-700 hover:to-indigo-700 transition-all duration-200 shadow-sm"
                      >
                        Apply <FaExternalLinkAlt className="ml-1 text-xs" />
                      </a>
                    </div>

                    {job.matchedSkill && (
                      <div className="mt-2 pt-2 border-t border-gray-50">
                        <span className="inline-block text-[11px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">
                          Matched: {job.matchedSkill}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <p>No job recommendations available at this time.</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
