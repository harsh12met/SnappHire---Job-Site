import React, { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { motion } from "framer-motion";
import { FaBriefcase, FaMapMarkerAlt, FaCalendarAlt, FaMoneyBillWave } from "react-icons/fa";
import { MdDescription, MdCategory } from "react-icons/md";
import SkillGapAnalyzer from "./SkillGapAnalyzer";

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState({});
  const navigateTo = useNavigate();

  const { isAuthorized, user } = useContext(Context);

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/v1/job/${id}`, {
        withCredentials: true,
      })
      .then((res) => {
        setJob(res.data.job);
      })
      .catch((error) => {
        navigateTo("/notfound");
      });
  }, [id, navigateTo]);

  if (!isAuthorized) {
    navigateTo("/login");
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container max-w-3xl mx-auto px-4 pt-20"
      >
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-6">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              {job.title}
            </h1>
            <div className="flex flex-wrap gap-3 text-white/90 text-sm">
              <span className="flex items-center">
                <MdCategory className="mr-1.5" /> {job.category}
              </span>
              <span className="flex items-center">
                <FaMapMarkerAlt className="mr-1.5" /> {job.city}, {job.country}
              </span>
            </div>
          </div>

          {/* Details Section */}
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 p-3 rounded-lg"
              >
                <div className="flex items-center text-violet-600 mb-1.5">
                  <FaBriefcase className="text-lg mr-2" />
                  <h3 className="font-medium text-sm">Location</h3>
                </div>
                <p className="text-gray-700 text-sm">{job.location}</p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 p-3 rounded-lg"
              >
                <div className="flex items-center text-violet-600 mb-1.5">
                  <FaMoneyBillWave className="text-lg mr-2" />
                  <h3 className="font-medium text-sm">Salary</h3>
                </div>
                <p className="text-gray-700 text-sm">
                  {job.fixedSalary ? job.fixedSalary : `${job.salaryFrom} - ${job.salaryTo}`}
                </p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 p-3 rounded-lg"
              >
                <div className="flex items-center text-violet-600 mb-1.5">
                  <FaCalendarAlt className="text-lg mr-2" />
                  <h3 className="font-medium text-sm">Posted On</h3>
                </div>
                <p className="text-gray-700 text-sm">{job.jobPostedOn}</p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 p-3 rounded-lg"
              >
                <div className="flex items-center text-violet-600 mb-1.5">
                  <MdCategory className="text-lg mr-2" />
                  <h3 className="font-medium text-sm">Category</h3>
                </div>
                <p className="text-gray-700 text-sm">{job.category}</p>
              </motion.div>
            </div>

            {/* Skill Gap Analyzer */}
            <SkillGapAnalyzer job={job} user={user} />

            {/* Description Section */}
            <div className="mb-6">
              <div className="flex items-center text-violet-600 mb-2">
                <MdDescription className="text-xl mr-2" />
                <h2 className="text-lg font-medium">Job Description</h2>
              </div>
              <p className="text-gray-700 text-sm leading-relaxed">
                {job.description}
              </p>
            </div>

            {/* Action Button */}
            {user && user.role === "Employer" ? (
              <></>
            ) : (
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  to={`/application/${job._id}`}
                  className="inline-block bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-2 px-6 rounded-lg text-sm font-medium hover:shadow-md transition-all duration-300"
                >
                  Apply Now
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default JobDetails;
