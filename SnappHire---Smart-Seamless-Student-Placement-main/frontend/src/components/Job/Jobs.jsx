import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { motion } from "framer-motion";
import { FaBriefcase, FaMapMarkerAlt, FaMoneyBillWave, FaClock } from "react-icons/fa";
import { BiSearchAlt } from "react-icons/bi";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    title: "",
    category: "",
    country: "",
    city: "",
    salaryFrom: "",
    salaryTo: "",
    expired: "",
  });

  const { isAuthorized } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized) {
      navigateTo("/");
    }
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/v1/job/getall`, {
        withCredentials: true,
      })
      .then((res) => {
        setJobs(res.data.jobs);
        setFilteredJobs(res.data.jobs);
      })
      .catch((error) => {
        console.log(error);
      });
  }, []);

  useEffect(() => {
    let filtered = jobs;
    Object.keys(filters).forEach((key) => {
      if (filters[key]) {
        filtered = filtered.filter((job) =>
          job[key].toString().toLowerCase().includes(filters[key].toString().toLowerCase())
        );
      }
    });
    setFilteredJobs(filtered);
  }, [filters, jobs]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const applyFilters = () => {
    setShowFilters(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-16 pt-24">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
            Discover Your Dream Job
          </h1>
          <p className="text-gray-600 text-lg">
            Browse through thousands of opportunities
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Panel */}
          <motion.aside 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className={`lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}
          >
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-24">
              <div className="flex items-center mb-6">
                <BiSearchAlt className="text-2xl text-violet-600 mr-2" />
                <h2 className="text-xl font-semibold">Search Filters</h2>
              </div>
              
              {Object.keys(filters).map((filter) => (
                <div key={filter} className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </label>
                  <input
                    type="text"
                    name={filter}
                    value={filters[filter]}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                    placeholder={`Enter ${filter}...`}
                  />
                </div>
              ))}
              
              <button
                onClick={applyFilters}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-6 rounded-xl hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
              >
                Apply Filters
              </button>
            </div>
          </motion.aside>

          {/* Jobs List */}
          <div className="lg:w-3/4">
            <div className="grid gap-6">
              {filteredJobs.map((job) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  key={job._id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2 hover:text-violet-600 transition-colors">
                          {job.title}
                        </h2>
                        <div className="flex items-center text-gray-600 gap-4">
                          <span className="flex items-center">
                            <FaBriefcase className="mr-2" /> {job.category}
                          </span>
                          <span className="flex items-center">
                            <FaMapMarkerAlt className="mr-2" /> {job.city}, {job.country}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-green-600 font-semibold flex items-center">
                          <FaMoneyBillWave className="mr-2" />
                          {job.fixedSalary ? job.fixedSalary : `${job.salaryFrom} - ${job.salaryTo}`}
                        </div>
                        <div className={`mt-2 px-3 py-1 rounded-full text-sm ${job.expired ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                          <FaClock className="inline mr-1" />
                          {job.expired ? "Expired" : "Active"}
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-600 mb-4 line-clamp-2">{job.description}</p>

                    <div className="flex justify-between items-center">
                      <div className="flex flex-wrap gap-2">
                        {['Full-time', job.role, job.category]
                          .filter(tag => tag) // Remove empty/null values
                          .map((tag, index) => (
                            <span 
                              key={index} 
                              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full text-sm transition-colors duration-200"
                            >
                              {tag}
                            </span>
                        ))}
                      </div>
                      <Link
                        to={`/job/${job._id}`}
                        className="inline-flex items-center px-6 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transform hover:-translate-y-0.5 transition-all duration-300"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Jobs;
