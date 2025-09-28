import React from "react";
import { FaUserPlus } from "react-icons/fa";
import { MdFindInPage } from "react-icons/md";
import { IoMdSend } from "react-icons/io";

const HowItWorks = () => {
  return (
    <div className="howitworks py-24 bg-gradient-to-br from-violet-50 to-indigo-100">
      <div className="container mx-auto px-4">
        <div className="mb-16 text-center">
          <h2 className="text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
            How It Works
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 mx-auto rounded-full mb-6"></div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Get started with our placement portal in three simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Step 1 */}
          <div className="group p-6 bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="bg-gradient-to-br from-violet-500 to-indigo-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <FaUserPlus className="text-3xl text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Create Account</h3>
            <p className="text-gray-600 leading-relaxed">
              Sign up by creating a user account on the portal. Provide your basic details to get started.
            </p>
          </div>

          {/* Step 2 */}
          <div className="group p-6 bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="bg-gradient-to-br from-violet-500 to-indigo-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <MdFindInPage className="text-3xl text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Find/Post Jobs</h3>
            <p className="text-gray-600 leading-relaxed">
              Browse available job listings or post new job openings. Tailor your search or job postings to match your needs.
            </p>
          </div>

          {/* Step 3 */}
          <div className="group p-6 bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="bg-gradient-to-br from-violet-500 to-indigo-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <IoMdSend className="text-3xl text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Apply & Recruit</h3>
            <p className="text-gray-600 leading-relaxed">
              Apply for jobs or recruit suitable candidates by submitting applications or job proposals through the portal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;