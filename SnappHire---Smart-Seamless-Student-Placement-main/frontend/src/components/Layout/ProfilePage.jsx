import React, { useEffect, useReducer } from 'react';
import axios from "axios";
import { motion } from "framer-motion";
import { 
  FaUser, FaPhone, FaIdCard, FaGraduationCap, 
  FaUniversity, FaBriefcase, FaExclamationTriangle, 
  FaCertificate 
} from 'react-icons/fa';

// Initial state
const initialState = {};

// Reducer function
const userReducer = (state, action) => {
    switch (action.type) {
        case 'SET_USER_DATA':
            return { ...state, ...action.payload };
        case 'UPDATE_FIELD':
            return { ...state, [action.field]: action.value };
        default:
            return state;
    }
};

const ProfilePage = () => {
    const [userData, dispatch] = useReducer(userReducer, initialState);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const res1 = await axios.get(
                    `${import.meta.env.VITE_API_URL}/api/v1/user/getuser`,
                    { withCredentials: true }
                );
                const user = await res1.data.user;
                console.log("Fetched user data:", user);
                dispatch({ type: 'SET_USER_DATA', payload: user });
            } catch (error) {
                console.log(error);
            }
        };
        fetchDetail();
    }, []);

    const updateField = (field, value) => {
        dispatch({ type: 'UPDATE_FIELD', field, value });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8 px-4">
            <motion.div 
                className="max-w-7xl mx-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {/* Profile Header */}
                <motion.div 
                    className="text-center mb-12"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
                        My Profile
                    </h1>
                    <div className="w-24 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 mx-auto rounded-full"></div>
                </motion.div>

                <div className="space-y-6">
                    {/* Personal Information */}
                    <ProfileSection
                        title="Personal Information"
                        icon={<FaUser />}
                        data={[
                            { label: "Full Name", value: userData.candidateFullName },
                            { label: "Father's Name", value: userData.fathersName },
                            { label: "Mother's Name", value: userData.mothersName },
                            { label: "Date of Birth", value: userData.dateOfBirth },
                            { label: "Gender", value: userData.gender },
                            { label: "Nationality", value: userData.nationality }
                        ]}
                        delay={0.1}
                    />

                    {/* Contact Information */}
                    <ProfileSection
                        title="Contact Information"
                        icon={<FaPhone />}
                        data={[
                            { label: "Student Mobile", value: userData.studentMobileNumber },
                            { label: "Parent Mobile", value: userData.parentMobileNumber },
                            { label: "Email", value: userData.email },
                            { label: "Current Address", value: userData.currentAddress },
                            { label: "Permanent City", value: userData.permanentResidenceCity },
                            { label: "State", value: userData.permanentResidenceState }
                        ]}
                        delay={0.2}
                    />

                    {/* Education Sections */}
                    <ProfileSection
                        title="Educational Background"
                        icon={<FaGraduationCap />}
                        delay={0.3}
                    >
                        <div className="space-y-6">
                            <EducationCard
                                title="10th Grade"
                                data={{
                                    "School": userData.schoolName,
                                    "Board": userData.boardName,
                                    "Year of Passing": userData.yearOfPassing10th,
                                    "Percentage": userData.percentage10th,
                                    "Gap Year": userData.yearGapAfter10th
                                }}
                            />

                            <EducationCard
                                title="12th Grade"
                                data={{
                                    "School": userData.schoolCollegeName12th,
                                    "Board": userData.boardName12th,
                                    "Year of Passing": userData.yearOfPassing12th,
                                    "Percentage": userData.percentage12th,
                                    "Gap Year": userData.yearGapAfter12th
                                }}
                            />

                            <EducationCard
                                title="Current Degree"
                                data={{
                                    "Program": userData.currentPursuingDegree,
                                    "Year of Admission": userData.yearOfAdmission,
                                    "Aggregate CGPA": userData.aggregateCGPITillSem5,
                                    "Aggregate Percentage": userData.aggregatePercentageTillSem5
                                }}
                            />
                        </div>
                    </ProfileSection>

                    {/* Additional Information */}
                    <ProfileSection
                        title="Professional Skills"
                        icon={<FaBriefcase />}
                        data={[
                            { label: "Technologies", value: userData.technologiesKnown },
                            { label: "Work Experience", value: `${userData.workExperienceYears} years ${userData.workExperienceMonths} months` },
                            { label: "Internship", value: `${userData.internshipCompany} - ${userData.internshipRole}` }
                        ]}
                        delay={0.4}
                    />
                </div>
            </motion.div>
        </div>
    );
};

// Helper Components
const ProfileSection = ({ title, icon, data, children, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
    >
        <div className="flex items-center gap-3 mb-6 text-violet-600">
            {icon}
            <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        </div>
        {data ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.map((item, index) => (
                    <InfoField key={index} label={item.label} value={item.value} />
                ))}
            </div>
        ) : children}
    </motion.div>
);

const InfoField = ({ label, value }) => (
    <div className="bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition-colors duration-200">
        <div className="text-sm text-gray-600">{label}</div>
        <div className="font-semibold text-gray-800">{value || 'Not specified'}</div>
    </div>
);

const EducationCard = ({ title, data }) => (
    <div className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors duration-200">
        <h3 className="text-lg font-semibold mb-3 text-violet-600">{title}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(data).map(([key, value]) => (
                <div key={key} className="text-sm">
                    <span className="text-gray-600">{key}:</span>
                    <span className="ml-2 font-medium text-gray-800">{value || 'Not specified'}</span>
                </div>
            ))}
        </div>
    </div>
);

export default ProfilePage;