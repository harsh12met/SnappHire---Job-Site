import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { motion } from "framer-motion";
import { FaBriefcase, FaMoneyBillWave, FaMapMarkerAlt } from "react-icons/fa";
import { MdCategory, MdDescription } from "react-icons/md";

const FieldHelper = ({ text }) => (
  <p className="text-xs text-gray-500 mt-1 ml-2">{text}</p>
);

const PostJob = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [location, setLocation] = useState("");
  const [salaryFrom, setSalaryFrom] = useState("");
  const [salaryTo, setSalaryTo] = useState("");
  const [fixedSalary, setFixedSalary] = useState("");
  const [salaryType, setSalaryType] = useState("default");

  const { isAuthorized, user } = useContext(Context);

  const handleJobPost = async (e) => {
    e.preventDefault();
    if (salaryType === "Fixed Salary") {
      setSalaryFrom("");
      setSalaryTo("");
    } else if (salaryType === "Ranged Salary") {
      setFixedSalary("");
    } else {
      setSalaryFrom("");
      setSalaryTo("");
      setFixedSalary("");
    }
    await axios
      .post(
        `${import.meta.env.VITE_API_URL}/api/v1/job/post`,
        fixedSalary.length >= 4
          ? {
              title,
              description,
              category,
              country,
              city,
              location,
              fixedSalary,
            }
          : {
              title,
              description,
              category,
              country,
              city,
              location,
              salaryFrom,
              salaryTo,
            },
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
          },
        }
      )

      setTitle(""), 
      setDescription(""), 
      setCategory(""), 
      setCountry(""), 
      setCity(""), 
      setLocation(""), 
      setSalaryFrom(""), 
      setSalaryTo(""), 
      setFixedSalary(""), 
      setSalaryType("")

      .then((res) => {
        toast.success(res.data.message);
      })
      .catch((err) => {
        toast.error(err.response.data.message);
      });
  };

  const navigateTo = useNavigate();
  if (!isAuthorized || (user && (user.role === "Student" && user.special === "" ))) {
    navigateTo("/");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-12 px-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto max-w-4xl"
      >
        <motion.div 
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          className="text-center mb-12 pt-8"
        >
          <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
            Post a New Job
          </h1>
          <p className="text-gray-600">Create an opportunity for talented individuals</p>
          <div className="w-24 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 mx-auto rounded-full mt-4"></div>
        </motion.div>

        <motion.form
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleJobPost}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8"
        >
          {/* Job Basic Info */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div whileHover={{ scale: 1.01 }} className="group">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  <FaBriefcase className="inline mr-2 text-violet-500" />
                  Job Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Senior Frontend Developer"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                />
                <FieldHelper text="Required • 3-30 characters" />
              </motion.div>

              <motion.div whileHover={{ scale: 1.01 }} className="group">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  <MdCategory className="inline mr-2 text-violet-500" />
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                >
                  <option value="">Select Category</option>
                  <option value="Graphics & Design">Graphics & Design</option>
                  <option value="Mobile App Development">Mobile App Development</option>
                  <option value="Frontend Web Development">Frontend Web Development</option>
                  <option value="MERN Stack Development">MERN Stack Development</option>
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  {/* ...other options... */}
                </select>
                <FieldHelper text="Required • Select job category" />
              </motion.div>
            </div>

            {/* Location Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div whileHover={{ scale: 1.01 }} className="group">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  <FaMapMarkerAlt className="inline mr-2 text-violet-500" />
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. United States"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                />
                <FieldHelper text="Required • Country name" />
              </motion.div>

              <motion.div whileHover={{ scale: 1.01 }} className="group">
                <label className="text-sm font-medium text-gray-700 mb-2 block">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. New York"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                />
                <FieldHelper text="Required • City name" />
              </motion.div>

              <motion.div whileHover={{ scale: 1.01 }} className="group">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Address</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Downtown, NY"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                />
                <FieldHelper text="Required • Minimum 20 characters" />
              </motion.div>
            </div>

            {/* Salary Info */}
            <div className="space-y-4">
              <motion.div whileHover={{ scale: 1.01 }} className="group">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  <FaMoneyBillWave className="inline mr-2 text-violet-500" />
                  Salary Type
                </label>
                <select
                  value={salaryType}
                  onChange={(e) => setSalaryType(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                >
                  <option value="default">Select Salary Type</option>
                  <option value="Fixed Salary">Fixed Salary</option>
                  <option value="Ranged Salary">Ranged Salary</option>
                </select>
              </motion.div>

              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ 
                  height: salaryType !== "default" ? "auto" : 0,
                  opacity: salaryType !== "default" ? 1 : 0
                }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                {salaryType === "Fixed Salary" ? (
                  <div>
                    <input
                      type="number"
                      placeholder="Enter Fixed Salary"
                      value={fixedSalary}
                      onChange={(e) => setFixedSalary(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                    />
                    <FieldHelper text="4-9 digits required" />
                  </div>
                ) : salaryType === "Ranged Salary" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <input
                        type="number"
                        placeholder="Salary From"
                        value={salaryFrom}
                        onChange={(e) => setSalaryFrom(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                      />
                      <FieldHelper text="4-9 digits required" />
                    </div>
                    <div>
                      <input
                        type="number"
                        placeholder="Salary To"
                        value={salaryTo}
                        onChange={(e) => setSalaryTo(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300"
                      />
                      <FieldHelper text="4-9 digits required" />
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Job Description */}
            <motion.div whileHover={{ scale: 1.01 }} className="group">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                <MdDescription className="inline mr-2 text-violet-500" />
                Job Description
              </label>
              <textarea
                rows="8"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the job requirements, responsibilities, and qualifications..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 resize-none"
              />
              <FieldHelper text="Required • 30-500 characters" />
            </motion.div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="mt-8 w-full py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
          >
            Post Job
          </motion.button>
        </motion.form>
      </motion.div>
    </div>
  );
};

export default PostJob;
