import React from "react";
import { motion } from "framer-motion";
import { FaBuilding, FaSuitcase, FaUsers, FaUserPlus } from "react-icons/fa";

const HeroSection = () => {
  const details = [
    {
      id: 1,
      title: "1,23,441",
      subTitle: "Live Job",
      icon: <FaSuitcase />,
      color: "from-blue-500 to-blue-600",
    },
    {
      id: 2,
      title: "91,220",
      subTitle: "Companies",
      icon: <FaBuilding />,
      color: "from-purple-500 to-purple-600",
    },
    {
      id: 3,
      title: "2,34,200",
      subTitle: "Job Seekers",
      icon: <FaUsers />,
      color: "from-pink-500 to-pink-600",
    },
    {
      id: 4,
      title: "1,03,761",
      subTitle: "Employers",
      icon: <FaUserPlus />,
      color: "from-indigo-500 to-indigo-600",
    },
  ];

  return (
    <div className="relative bg-gradient-to-b from-white to-gray-50 text-black py-20 font-poppins overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-blue-100 opacity-50 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-purple-100 opacity-50 blur-3xl" />
      </div>

      <div className="container mx-auto flex flex-col items-center text-center px-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="title mb-16 pt-32 max-w-4xl"
        >
          <h1 className="text-5xl md:text-7xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Find a job that suits your interests and skills
          </h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-gray-600 mt-6 text-lg max-w-2xl mx-auto"
          >
            Explore thousands of job opportunities from top companies. Whether you're a seasoned professional or a fresh graduate, find the perfect role that matches your career aspirations.
          </motion.p>
          <a
            href="/mock-interview"
            className="inline-block mt-8 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xl font-semibold rounded-2xl shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-300"
          >
            🚀 Try Mock Interview
          </a>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8 }}
        className="details grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4 md:px-36 relative z-10"
      >
        {details.map((element, index) => (
          <motion.div
            key={element.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + index * 0.1 }}
            whileHover={{ scale: 1.05, translateY: -5 }}
            className="card bg-white rounded-2xl p-8 flex flex-col items-center shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
          >
            <div className={`icon text-4xl mb-4 p-4 rounded-xl bg-gradient-to-r ${element.color} text-white transform transition-transform group-hover:scale-110`}>
              {element.icon}
            </div>
            <div className="content text-center">
              <motion.p 
                className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {element.title}
              </motion.p>
              <p className="text-gray-600 mt-2 font-medium">{element.subTitle}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default HeroSection;