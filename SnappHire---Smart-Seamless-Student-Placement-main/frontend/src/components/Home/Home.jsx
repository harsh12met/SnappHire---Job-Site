import React, { useContext, useEffect } from "react";
import { Context } from "../../main";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import HeroSection from "./HeroSection";
import HowItWorks from "./HowItWorks";
import PopularCategories from "./PopularCategories";
import PopularCompanies from "./PopularCompanies";

const Home = () => {
  const { isAuthorized } = useContext(Context);

  useEffect(() => {
    // Smooth scroll to top when component mounts
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!isAuthorized) {
    return <Navigate to={"/login"} />;
  }

  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.2
      }
    },
    exit: { opacity: 0, y: -20 }
  };

  const sectionVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
      className="min-h-screen bg-gradient-to-b from-white to-gray-50"
    >
      <main className="relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-blue-50 rounded-full blur-3xl opacity-20 transform translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-purple-50 rounded-full blur-3xl opacity-20 transform -translate-x-1/2 translate-y-1/2" />
        </div>

        {/* Content sections */}
        <div className="relative z-10">
          <motion.section variants={sectionVariants}>
            <HeroSection />
          </motion.section>

          <motion.section 
            variants={sectionVariants}
            className="mt-20"
          >
            <HowItWorks />
          </motion.section>

          <motion.section 
            variants={sectionVariants}
            className="mt-20"
          >
            <PopularCategories />
          </motion.section>

          <motion.section 
            variants={sectionVariants}
            className="mt-20 mb-20"
          >
            <PopularCompanies />
          </motion.section>
        </div>
      </main>
    </motion.div>
  );
};

export default Home;