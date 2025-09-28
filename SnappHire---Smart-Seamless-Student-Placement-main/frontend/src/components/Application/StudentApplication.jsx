import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaEye, FaTrash } from "react-icons/fa";
import { MdDescription } from "react-icons/md";

const StudentApplication = () => {
  const { user, isAuthorized } = useContext(Context);
  const [applications, setApplications] = useState([]);
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized) {
      navigateTo("/");
    }
    const fetchApplications = async () => {
      try {
        const url = `${import.meta.env.VITE_API_URL}/api/v1/application/jobseeker/getall`; 
        const { data } = await axios.get(url, { withCredentials: true });
        setApplications(data.applications);
      } catch (error) {
        toast.error(error.response.data.message);
      }
    };

    fetchApplications();
  }, [user, isAuthorized]);

  const deleteApplication = async (id) => {
    try {
      const { data } = await axios.delete(`${import.meta.env.VITE_API_URL}/api/v1/application/delete/${id}`, {
        withCredentials: true,
      });
      toast.success(data.message);
      setApplications((prev) => prev.filter((application) => application._id !== id));
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="container mx-auto max-w-5xl px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 pt-20"
        >
          <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
            My Applications
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 mx-auto rounded-full"></div>
        </motion.div>

        <AnimatePresence>
          {applications.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-xl p-8 text-center shadow-lg"
            >
              <p className="text-gray-500 text-lg">No Applications Found</p>
            </motion.div>
          ) : (
            <motion.div className="space-y-6">
              {applications.map((element, index) => (
                <ApplicationCard
                  key={element._id}
                  element={element}
                  deleteApplication={deleteApplication}
                  index={index}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

const ApplicationCard = ({ element, deleteApplication, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
    >
      <div className="p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Column - Personal Info */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">{element.name}</h2>
            
            <div className="space-y-4">
              <div className="flex items-center text-gray-600">
                <FaEnvelope className="w-5 h-5 text-violet-500 mr-3" />
                <div>
                  <span className="font-medium">Email</span>
                  <p>{element.email}</p>
                </div>
              </div>
              
              <div className="flex items-center text-gray-600">
                <FaPhone className="w-5 h-5 text-violet-500 mr-3" />
                <div>
                  <span className="font-medium">Phone</span>
                  <p>{element.phone}</p>
                </div>
              </div>
              
              <div className="flex items-start text-gray-600">
                <FaMapMarkerAlt className="w-5 h-5 text-violet-500 mr-3 mt-1" />
                <div>
                  <span className="font-medium">Address</span>
                  <p>{element.address}</p>
                </div>
              </div>

              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href={element.resume.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 bg-violet-100 text-violet-600 rounded-lg hover:bg-violet-200 transition-colors"
              >
                <FaEye className="mr-2" />
                View Resume
              </motion.a>
            </div>
          </div>

          {/* Right Column - Cover Letter */}
          <div className="flex-1">
            <div className="bg-gray-50 rounded-xl p-5 h-full">
              <div className="flex items-center mb-4">
                <MdDescription className="w-5 h-5 text-violet-500 mr-2" />
                <h3 className="font-semibold text-gray-800">Cover Letter</h3>
              </div>
              <p className="text-gray-600 leading-relaxed">{element.coverLetter}</p>
            </div>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => deleteApplication(element._id)}
          className="mt-6 w-full bg-gradient-to-r from-red-500 to-pink-500 text-white py-3 px-6 rounded-lg font-medium hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
        >
          <FaTrash />
          Delete Application
        </motion.button>
      </div>
    </motion.div>
  );
};

export default StudentApplication;