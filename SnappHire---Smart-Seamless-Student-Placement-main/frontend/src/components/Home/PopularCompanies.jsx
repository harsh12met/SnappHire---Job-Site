import React from "react";
import { motion } from "framer-motion";
import { FaMicrosoft, FaApple, FaGoogle, FaAmazon } from "react-icons/fa";
import { SiTesla, SiInfosys, SiTcs, SiWipro } from "react-icons/si";

const PopularCompanies = () => {
  const companies = [
    {
      id: 1,
      title: "Microsoft",
      location: "Electronic City, Bangalore",
      openPositions: 10,
      icon: <FaMicrosoft />,
      color: "from-blue-500 to-blue-600",
    },
    {
      id: 2,
      title: "Infosys",
      location: "Whitefield, Bangalore",
      openPositions: 15,
      icon: <SiInfosys />,
      color: "from-blue-600 to-indigo-600",
    },
    {
      id: 3,
      title: "TCS",
      location: "Manyata Tech Park, Bangalore",
      openPositions: 20,
      icon: <SiTcs />,
      color: "from-purple-500 to-purple-600",
    },
    {
      id: 4,
      title: "Wipro",
      location: "Sarjapur Road, Bangalore",
      openPositions: 12,
      icon: <SiWipro />,
      color: "from-indigo-500 to-indigo-600",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Top Companies Hiring
          </h2>
          <p className="text-gray-600 text-lg">
            Explore opportunities with India's leading tech companies
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {companies.map((company) => (
            <motion.div
              key={company.id}
              variants={itemVariants}
              whileHover={{ scale: 1.03 }}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
            >
              <div className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`text-3xl bg-gradient-to-r ${company.color} p-3 rounded-xl text-white`}>
                    {company.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">{company.title}</h3>
                    <p className="text-gray-500 text-sm">{company.location}</p>
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:opacity-90 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <span>{company.openPositions} Open Positions</span>
                    <span className="text-lg">→</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default PopularCompanies;