import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaFileAlt, FaRegFile } from "react-icons/fa";

const MyApplications = () => {
  const { user, isAuthorized } = useContext(Context);
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigateTo = useNavigate();
  const { ID } = useParams();

  useEffect(() => {
    if (!isAuthorized) {
      navigateTo("/");
    }
    const fetchApplications = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/v1/application/${ID}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
            withCredentials: true,
          }
        );
        setApplications(data.application || []);
        setError("");
      } catch (error) {
        const msg = error.response?.data?.message || error.message || "Unknown error";
        setError(msg);
        toast.error(msg);
        console.error("[MyApplications] API error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, [user, isAuthorized, ID, navigateTo]);

  // Defensive: Prevent blank page if user or applications is undefined/null
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="bg-white shadow-lg rounded-xl p-8 mt-24">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Applications</h2>
          <p className="text-gray-700 mb-2">{error}</p>
          <button className="mt-4 px-4 py-2 bg-violet-600 text-white rounded-lg" onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }
  if (!user) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-lg text-gray-700">Loading user data...</p></div>;
  }
  if (!Array.isArray(applications)) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-lg text-red-600">Invalid applications data.</p></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 pt-24 pb-12 px-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="container mx-auto max-w-6xl"
      >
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
              {user?.role === "Student" ? "My Applications" : "Applications"}
            </h1>
            <p className="text-gray-600 text-lg">
              Track and manage your applications
            </p>
          </motion.div>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "6rem" }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="w-24 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 mx-auto rounded-full mt-6"
          />
        </motion.div>

        <AnimatePresence>
          {isLoading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-center items-center py-20"
            >
              <div className="loader"></div>
            </motion.div>
          ) : applications.length === 0 ? (
            <EmptyState />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {applications.map((element, index) => (
                <ApplicationCard
                  key={element._id}
                  element={element}
                  index={index}
                  user={user}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const EmptyState = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="bg-white rounded-2xl shadow-xl border border-gray-100 p-12 text-center"
  >
    <motion.div
      animate={{
        y: [0, -10, 0],
        transition: {
          duration: 2,
          repeat: Infinity,
          repeatType: "reverse",
        },
      }}
    >
      <FaRegFile className="mx-auto text-6xl text-gray-300 mb-4" />
    </motion.div>
    <h2 className="text-2xl font-semibold text-gray-800 mb-4">
      No Applications Found
    </h2>
    <p className="text-gray-600 text-lg">
      Start applying to jobs to see your applications here
    </p>
  </motion.div>
);

const ApplicationCard = ({ element, index, user }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
    >
      <div className="p-6">
        {/* Header with Name and Status */}
        <div className="flex justify-between items-center mb-4">
          <motion.h2
            initial={{ x: -20 }}
            animate={{ x: 0 }}
            className="text-xl font-bold text-gray-800"
          >
            {element.name}
          </motion.h2>
          <span className={`px-3 py-1 rounded-full text-sm font-medium 
            ${element.status === 'Accepted' ? 'bg-green-100 text-green-700' : element.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-violet-50 text-violet-600'}`}>
            {element.status || 'Pending'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {/* Contact Info - Takes 3 columns */}
          <div className="md:col-span-3 space-y-3">
            <motion.div
              whileHover={{ x: 5 }}
              className="flex items-center gap-2 text-gray-600"
            >
              <div className="bg-violet-50 p-1.5 rounded-lg">
                <FaEnvelope className="text-violet-500 w-3.5 h-3.5" />
              </div>
              <p className="text-sm">{element.email}</p>
            </motion.div>

            <motion.div
              whileHover={{ x: 5 }}
              className="flex items-center gap-2 text-gray-600"
            >
              <div className="bg-indigo-50 p-1.5 rounded-lg">
                <FaPhone className="text-indigo-500 w-3.5 h-3.5" />
              </div>
              <p className="text-sm">{element.phone}</p>
            </motion.div>

            <motion.div
              whileHover={{ x: 5 }}
              className="flex items-center gap-2 text-gray-600"
            >
              <div className="bg-purple-50 p-1.5 rounded-lg">
                <FaMapMarkerAlt className="text-purple-500 w-3.5 h-3.5" />
              </div>
              <p className="text-sm truncate">{element.address}</p>
            </motion.div>
          </div>

          {/* Cover Letter - Takes 3 columns */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-3"
          >
            <div className="bg-gray-50 rounded-lg p-3 h-full">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Cover Letter</h3>
              <p className="text-sm text-gray-600 line-clamp-3">{element.coverLetter}</p>
            </div>
          </motion.div>

          {/* Resume Button - Takes 1 column */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="md:col-span-1 flex items-center"
          >
            <a
              href={element.resume.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full"
            >
              <div className="bg-gradient-to-r from-violet-50 to-indigo-50 p-3 rounded-lg hover:from-violet-100 hover:to-indigo-100 transition-all duration-300 text-center">
                <FaFileAlt className="mx-auto text-violet-600 mb-1" />
                <span className="text-sm font-medium text-violet-600">Resume</span>
              </div>
            </a>
          </motion.div>
        </div>
        {/* Show Jitsi Interview Link if Accepted */}
        {element.status === 'Accepted' && element.interviewLink && (
          <div className="mt-6">
            <a
              href={element.interviewLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-5 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium border border-blue-200 hover:bg-blue-100 transition-all duration-200"
            >
              Join Interview: {element.interviewLink}
            </a>
          </div>
        )}
        {/* AI Interview Analyzer: Employer can upload audio for analysis */}
        {user?.role === 'Employer' && element.status === 'Accepted' && (
          <div className="mt-6">
            <AIInterviewAnalyzer applicationId={element._id} />
          </div>
        )}
        {/* Accept/Reject Buttons for Employer */}
        {user?.role === 'Employer' && element.status === 'Pending' && (
          <div className="flex gap-4 mt-6 justify-end">
            <button
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium shadow hover:from-green-600 hover:to-emerald-700 transition-all duration-200"
              onClick={async () => {
                try {
                  const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/application/accept`, { applicationId: element._id }, { withCredentials: true });
                  toast.success(data.message || 'Applicant accepted and interview email sent!');
                } catch (error) {
                  toast.error(error.response?.data?.message || 'Error accepting applicant');
                }
              }}
            >
              Accept
            </button>
            <button
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-red-500 to-pink-600 text-white font-medium shadow hover:from-red-600 hover:to-pink-700 transition-all duration-200"
              onClick={async () => {
                try {
                  const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/application/reject`, { applicationId: element._id }, { withCredentials: true });
                  toast.success(data.message || 'Rejection email sent to applicant.');
                } catch (error) {
                  toast.error(error.response?.data?.message || 'Error rejecting applicant');
                }
              }}
            >
              Reject
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// --- AI Interview Analyzer Component ---
const AIInterviewAnalyzer = ({ applicationId }) => {
  const [audio, setAudio] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setAudio(e.target.files[0]);
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!audio) return;
    setLoading(true);
    setResult(null);
    const formData = new FormData();
    formData.append('applicationId', applicationId);
    formData.append('audio', audio);
    try {
      const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/application/analyze-interview`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true,
      });
      setResult(data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'AI analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
      <label className="block mb-2 font-medium">Upload Interview Audio (.mp3, .wav, .m4a):</label>
      <input
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="mb-2"
      />
      <button
        onClick={handleAnalyze}
        disabled={!audio || loading}
        className="ml-2 px-4 py-2 rounded bg-violet-600 text-white font-medium disabled:bg-gray-300"
      >
        {loading ? 'Analyzing...' : 'Analyze Interview'}
      </button>
      {result && (
        <div className="mt-4">
          <h4 className="font-semibold mb-1">AI Analysis Result:</h4>
          <div className="mb-2"><b>Transcript:</b> <span className="text-gray-700">{result.transcript}</span></div>
          <div className="mb-2"><b>Matched Keywords:</b> <span className="text-gray-700">{result.keywordsMatched.join(', ') || 'None'}</span></div>
          <div className="mb-2"><b>Score:</b> <span className="text-gray-700">{result.score}%</span></div>
          <div className="mb-2"><b>Feedback:</b> <span className="text-gray-700">{result.feedback}</span></div>
        </div>
      )}
    </div>
  );
};

export default MyApplications;

// Add this CSS to your global styles or component
const styles = `
.loader {
  width: 48px;
  height: 48px;
  border: 5px solid #f3f3f3;
  border-bottom-color: #6d28d9;
  border-radius: 50%;
  display: inline-block;
  box-sizing: border-box;
  animation: rotation 1s linear infinite;
}

@keyframes rotation {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
`;