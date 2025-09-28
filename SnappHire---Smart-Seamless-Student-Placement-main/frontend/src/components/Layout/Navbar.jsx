import React, { useContext, useState } from "react";
import { Context } from "../../main";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { FiMenu, FiX } from "react-icons/fi";
import { BiHomeAlt, BiBriefcase, BiUser } from "react-icons/bi";
import { HiOutlineDocumentAdd } from "react-icons/hi";
import { MdOutlineBusinessCenter } from "react-icons/md";
import { FaUserPlus, FaBriefcase, FaFileAlt } from "react-icons/fa";
import { GoGlobe } from "react-icons/go";

const Navbar = () => {
  const [show, setShow] = useState(false);
  const { isAuthorized, setIsAuthorized, user } = useContext(Context);
  const navigateTo = useNavigate();

  const handleLogout = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/user/logout`,
        {
          withCredentials: true,
        }
      );
      toast.success(response.data.message);
      setIsAuthorized(false);
      navigateTo("/login");
    } catch (error) {
      toast.error(error.response.data.message);
      setIsAuthorized(true);
    }
  };

  const toggleMenu = () => {
    setShow(!show);
  };

  return (
    <nav className={`fixed w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 shadow-xl z-50 ${isAuthorized ? "block" : "hidden"}`}>
      <div className="container mx-auto">
        <div className="flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold flex items-center"
          >
            <Link to="/" className="group flex items-center space-x-3">
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="relative"
              >
                <FaBriefcase className="w-7 h-7 text-white/90" />
              </motion.div>
              <div className="flex items-center">
                <motion.span 
                  whileHover={{ scale: 1.02 }}
                  className="text-2xl font-bold text-white"
                >
                  Snapp
                  <span className="text-yellow-300">
                    Hire
                  </span>
                </motion.span>
              </div>
            </Link>
          </motion.div>

          <div className="md:hidden">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleMenu}
              className="p-2"
            >
              {show ? (
                <FiX className="text-2xl" />
              ) : (
                <FiMenu className="text-2xl" />
              )}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          <motion.ul
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`flex-col md:flex-row md:flex md:items-center md:justify-end mt-4 md:mt-0 ${
              show ? "block" : "hidden md:flex"
            }`}
          >
            <NavItem icon={<BiHomeAlt />} to="/" onClick={toggleMenu}>
              Home
            </NavItem>
            <NavItem icon={<BiBriefcase />} to="/job/getall" onClick={toggleMenu}>
              All Jobs
            </NavItem>
            {user && user.role === "Student" && (
              <NavItem icon={<GoGlobe />} to="/job/external" onClick={toggleMenu}>
                External Jobs
              </NavItem>
            )}
            {user && user.role !== "Employer" && (
              <NavItem icon={<BiUser />} to="/applications/me" onClick={toggleMenu}>
                My Applications
              </NavItem>
            )}

            {user && (user.role === "Employer" || user.special === "special") && (
              <>
                <NavItem icon={<HiOutlineDocumentAdd />} to="/job/post" onClick={toggleMenu}>
                  Post Jobs
                </NavItem>
                <NavItem icon={<MdOutlineBusinessCenter />} to="/job/me" onClick={toggleMenu}>
                  Jobs Posted
                </NavItem>
                <NavItem icon={<FaUserPlus />} to="/invite/student" onClick={toggleMenu}>
                  Invite Students
                </NavItem>
              </>
            )}

            {user && user.role === "Student" && (
              <>
                <NavItem icon={<FaFileAlt />} to="/resume/analyzer" onClick={toggleMenu}>
                  Resume Analyzer
                </NavItem>
                <NavItem icon={<BiUser />} to="/profile/student" onClick={toggleMenu}>
                  Profile
                </NavItem>
              </>
            )}

            <motion.li className="md:ml-6 my-2 md:my-0">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                className="w-full md:w-auto py-2 px-6 bg-white text-blue-600 rounded-full font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-gray-50"
              >
                Logout
              </motion.button>
            </motion.li>
          </motion.ul>
        </AnimatePresence>
      </div>
    </nav>
  );
};

// NavItem component for consistent styling
const NavItem = ({ icon, children, to, onClick }) => (
  <motion.li className="md:ml-6 my-2 md:my-0">
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2 py-2 md:py-0 hover:text-white/80 transition-colors duration-200"
    >
      {icon}
      <span>{children}</span>
    </Link>
  </motion.li>
);

export default Navbar;