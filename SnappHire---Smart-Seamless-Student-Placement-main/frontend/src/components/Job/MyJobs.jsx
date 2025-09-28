import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaCheck, FaEdit, FaTrash, FaUsers, FaBriefcase } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";
import { Context } from "../../main";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const MyJobs = () => {
  const [myJobs, setMyJobs] = useState([]);
  const [editingMode, setEditingMode] = useState(null);
  const { isAuthorized, user } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized || (user && (user.role === "Student" && user.special === "" ))) {
      navigateTo("/");
    }
    const fetchJobs = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/v1/job/getmyjobs`,
          { withCredentials: true }
        );
        setMyJobs(data.myJobs);
      } catch (error) {
        toast.error(error.response.data.message);
        setMyJobs([]);
      }
    };
    fetchJobs();
  }, []);

  const handleEnableEdit = (jobId) => {
    setEditingMode(jobId);
  };

  const handleDisableEdit = () => {
    setEditingMode(null);
  };

  const handleUpdateJob = async (jobId) => {
    const updatedJob = myJobs.find((job) => job._id === jobId);
    await axios
      .put(`${import.meta.env.VITE_API_URL}/api/v1/job/update/${jobId}`, updatedJob, {
        withCredentials: true,
      })
      .then((res) => {
        toast.success(res.data.message);
        setEditingMode(null);
      })
      .catch((error) => {
        toast.error(error.response.data.message);
      });
  };
  
  const handleDeleteJob = async (jobId) => {
    await axios
      .delete(`${import.meta.env.VITE_API_URL}/api/v1/job/delete/${jobId}`, {
        withCredentials: true,
      })
      .then((res) => {
        toast.success(res.data.message);
        setMyJobs((prevJobs) => prevJobs.filter((job) => job._id !== jobId));
      })
      .catch((error) => {
        toast.error(error.response.data.message);
      });
  };

  const handleInputChange = (jobId, field, value) => {
    setMyJobs((prevJobs) =>
      prevJobs.map((job) =>
        job._id === jobId ? { ...job, [field]: value } : job
      )
    );
  };

  const handleApplications = async(jobId) =>{
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/application/${jobId}`, 
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      navigateTo(`/applications/jobs/${jobId}`)
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 pt-24 pb-12 px-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="container mx-auto max-w-6xl"
      >
        {/* Enhanced Header Section */}
        <motion.div 
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
              Your Posted Jobs
            </h1>
            <p className="text-gray-600 text-lg">
              Manage and track your job listings
            </p>
          </motion.div>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "6rem" }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="w-24 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 mx-auto rounded-full mt-6"
          />
        </motion.div>

        {/* Enhanced Job Cards Section */}
        <AnimatePresence>
          {myJobs.length > 0 ? (
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-8"
            >
              {myJobs.map((element, index) => (
                <JobCard 
                  key={element._id} 
                  element={element}
                  editingMode={editingMode}
                  handleInputChange={handleInputChange}
                  handleUpdateJob={handleUpdateJob}
                  handleDeleteJob={handleDeleteJob}
                  handleEnableEdit={handleEnableEdit}
                  handleDisableEdit={handleDisableEdit}
                  handleApplications={handleApplications}
                  index={index}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl shadow-xl border border-gray-100 p-12 text-center"
            >
              <motion.div
                animate={{ 
                  y: [0, -10, 0],
                  transition: { 
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }
                }}
              >
                <FaBriefcase className="mx-auto text-7xl text-gray-300 mb-6" />
              </motion.div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                No Jobs Posted Yet
              </h2>
              <p className="text-gray-600 text-lg mb-8">
                Start creating opportunities by posting your first job listing
              </p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigateTo('/job/post')}
                className="px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Create Your First Job Post
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

// Update JobCard styling
const JobCard = ({ 
  element, 
  editingMode, 
  handleInputChange, 
  handleUpdateJob,
  handleDeleteJob,
  handleEnableEdit,
  handleDisableEdit,
  handleApplications,
  index 
}) => {
  const isEditing = editingMode === element._id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 hover:shadow-xl transition-all duration-300"
    >
      {/* Add a status badge */}
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm font-medium">
          Posted on: {new Date(element.jobPostedOn).toLocaleDateString()}
        </span>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          element.expired 
            ? 'bg-red-100 text-red-600' 
            : 'bg-green-100 text-green-600'
        }`}>
          {element.expired ? 'Expired' : 'Active'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Title Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Title</label>
          <input
            type="text"
            disabled={!isEditing}
            value={element.title}
            onChange={(e) => handleInputChange(element._id, "title", e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
          />
        </div>

        {/* Category Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Category</label>
          <select
            value={element.category}
            onChange={(e) => handleInputChange(element._id, "category", e.target.value)}
            disabled={!isEditing}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
          >
            <option value="Graphics & Design">Graphics & Design</option>
            <option value="Mobile App Development">Mobile App Development</option>
            <option value="Frontend Web Development">Frontend Web Development</option>
            <option value="MERN Stack Development">MERN Stack Development</option>
            <option value="Artificial Intelligence">Artificial Intelligence</option>
          </select>
        </div>

        {/* Salary Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Salary</label>
          {element.fixedSalary ? (
            <input
              type="number"
              disabled={!isEditing}
              value={element.fixedSalary}
              onChange={(e) => handleInputChange(element._id, "fixedSalary", e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
            />
          ) : (
            <div className="flex gap-3">
              <input
                type="number"
                disabled={!isEditing}
                value={element.salaryFrom}
                onChange={(e) => handleInputChange(element._id, "salaryFrom", e.target.value)}
                placeholder="From"
                className="w-1/2 px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
              />
              <input
                type="number"
                disabled={!isEditing}
                value={element.salaryTo}
                onChange={(e) => handleInputChange(element._id, "salaryTo", e.target.value)}
                placeholder="To"
                className="w-1/2 px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
              />
            </div>
          )}
        </div>

        {/* Location Fields */}
        <div className="space-y-2 md:col-span-2 lg:col-span-3">
          <label className="text-sm font-medium text-gray-700">Location</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              disabled={!isEditing}
              value={element.country}
              onChange={(e) => handleInputChange(element._id, "country", e.target.value)}
              placeholder="Country"
              className="px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
            />
            <input
              type="text"
              disabled={!isEditing}
              value={element.city}
              onChange={(e) => handleInputChange(element._id, "city", e.target.value)}
              placeholder="City"
              className="px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
            />
            <input
              type="text"
              disabled={!isEditing}
              value={element.location}
              onChange={(e) => handleInputChange(element._id, "location", e.target.value)}
              placeholder="Full Address"
              className="px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
            />
          </div>
        </div>

        {/* Description Field */}
        <div className="space-y-2 md:col-span-2 lg:col-span-3">
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea
            rows={3}
            disabled={!isEditing}
            value={element.description}
            onChange={(e) => handleInputChange(element._id, "description", e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50 resize-none"
          />
        </div>

        {/* Job Status */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Status</label>
          <select
            value={element.expired}
            onChange={(e) => handleInputChange(element._id, "expired", e.target.value)}
            disabled={!isEditing}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all duration-300 disabled:bg-gray-50"
          >
            <option value={false}>Active</option>
            <option value={true}>Expired</option>
          </select>
        </div>
      </div>

      {/* Enhanced action buttons */}
      <div className="mt-8 flex flex-wrap justify-end gap-4">
        {isEditing ? (
          <>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleUpdateJob(element._id)}
              className="px-6 py-2.5 bg-green-500 text-white rounded-xl hover:bg-green-600 shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
            >
              <FaCheck /> Save Changes
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDisableEdit}
              className="px-6 py-2.5 bg-gray-500 text-white rounded-xl hover:bg-gray-600 shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
            >
              <RxCross2 /> Cancel
            </motion.button>
          </>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleEnableEdit(element._id)}
            className="px-6 py-2.5 bg-violet-500 text-white rounded-xl hover:bg-violet-600 shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
          >
            <FaEdit /> Edit
          </motion.button>
        )}
        
        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleApplications(element._id)}
          className="px-6 py-2.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
        >
          <FaUsers /> View Applications
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleDeleteJob(element._id)}
          className="px-6 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
        >
          <FaTrash /> Delete
        </motion.button>
      </div>
    </motion.div>
  );
};

export default MyJobs;