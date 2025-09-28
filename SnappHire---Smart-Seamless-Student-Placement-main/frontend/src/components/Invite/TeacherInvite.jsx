import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { FaCheck, FaSearch, FaLock, FaEnvelope, FaPaste, FaUserPlus, FaUsers, FaStar, FaTimes, FaSpinner } from "react-icons/fa";
import { Link } from "react-router-dom";

const TeacherInvite = () => {
    const [showPopup, setShowPopup] = useState(false);
    const [input, setInput] = useState("");
    const [passCode, setPassCode] = useState("");
    const [code, setCode] = useState(false);
    const [appCode, setAppCode] = useState("");
    const [special, setSpecial] = useState(false);
    const [bulkInvite, setBulkInvite] = useState(false);
    const [loading, setLoading] = useState(false);
    const [students, setStudents] = useState([
        { id: "sdfa", name: "John Doe", email: "john@example.com", status: "Active" },
        { id: "sdfa", name: "Jane Smith", email: "jane@example.com", status: "Pending" },
    ]);

    const fetchdetail = async () => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/v1/user/getstudent`,
                {
                    withCredentials: true,
                }
            );
            const res1 = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/v1/user/getuser`,
                { withCredentials: true },
                {
                    withCredentials: true,
                }
            );
            const u = await res1.data.user;
            if (u.passCode === "") {
                setCode(true);
            }
            setPassCode(u.passCode);
            const st = await res.data.user;
            console.log(st)
            setStudents([...st])
        } catch (error) {
            console.log(error);
            toast.error("Failed to fetch student data");
        }
    };

    useEffect(() => {
        fetchdetail();
    }, []);

    const handleSingleInvite = () => {
        setShowPopup(true);
        setBulkInvite(false);
    };

    const handleBulkInvite = () => {
        setShowPopup(true);
        setBulkInvite(true);
    };

    const handleClosePopup = () => {
        setShowPopup(false);
        setInput("");
    };

    const handleSpecialInvite = () => {
        setSpecial(true);
    };
    
    const handleSpecialClose = () => {
        setSpecial(false);
        setInput("");
    };

    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleSingleInviteSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim()) {
            toast.error("Please enter an email address", {
                duration: 3000,
                icon: '⚠️'
            });
            return;
        }

        if (!validateEmail(input)) {
            toast.error("Please enter a valid email address", {
                duration: 3000,
                icon: '⚠️'
            });
            return;
        }

        setLoading(true);
        try {
            // Create a professional email template for single invite
            const emailData = {
                email: input,
                template: "single",
                subject: "Invitation to Join Placement Platform"
            };

            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/v1/invites/student`,
                emailData,
                {
                    withCredentials: true,
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            toast.success(`Invitation sent to ${input}`, {
                duration: 4000,
                icon: '✉️'
            });
            setInput("");
            setShowPopup(false);
            fetchdetail();
        } catch (error) {
            console.error(error);
            const errorMessage = error.response?.data?.message || "Failed to send invitation";
            toast.error(errorMessage, {
                duration: 4000,
                icon: '❌'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleBulkInviteSubmit = async (e) => {
        e.preventDefault();
        const emails = input.split(',').map(email => email.trim()).filter(email => email);
        
        if (emails.length === 0) {
            toast.error("Please enter at least one email address", {
                duration: 3000,
                icon: '⚠️'
            });
            return;
        }

        const invalidEmails = emails.filter(email => !validateEmail(email));
        if (invalidEmails.length > 0) {
            toast.error(`Invalid email(s): ${invalidEmails.join(', ')}`, {
                duration: 4000,
                icon: '⚠️'
            });
            return;
        }

        setLoading(true);
        try {
            // Send bulk invites in parallel with professional template
            const promises = emails.map(email => 
                axios.post(
                    `${import.meta.env.VITE_API_URL}/api/v1/invites/student`,
                    {
                        email,
                        template: "bulk",
                        subject: "Invitation to Join Placement Platform"
                    },
                    {
                        withCredentials: true,
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                )
            );

            await Promise.all(promises);
            
            toast.success(`Successfully sent ${emails.length} invitation${emails.length !== 1 ? 's' : ''}`, {
                duration: 4000,
                icon: '✉️'
            });
            setInput("");
            setShowPopup(false);
            fetchdetail();
        } catch (error) {
            console.error(error);
            toast.error("Failed to send some invitations. Please try again.", {
                duration: 4000,
                icon: '❌'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSpecialInviteSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim()) {
            toast.error("Please enter an email address", {
                duration: 3000,
                icon: '⚠️'
            });
            return;
        }

        if (!validateEmail(input)) {
            toast.error("Please enter a valid email address", {
                duration: 3000,
                icon: '⚠️'
            });
            return;
        }

        setLoading(true);
        try {
            // Create a special invitation with VIP template
            const emailData = {
                email: input,
                template: "special",
                subject: "Special Invitation to Join Placement Platform"
            };

            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/v1/invites/special`,
                emailData,
                {
                    withCredentials: true,
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            toast.success(`Special invitation sent to ${input}`, {
                duration: 4000,
                icon: '🌟'
            });
            setInput("");
            setSpecial(false);
            fetchdetail();
        } catch (error) {
            console.error(error);
            const errorMessage = error.response?.data?.message || "Failed to send special invitation";
            toast.error(errorMessage, {
                duration: 4000,
                icon: '❌'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCodeSubmit = async () => {
        if (!appCode.trim()) {
            toast.error("Please enter a passcode", {
                duration: 3000,
                icon: '⚠️'
            });
            return;
        }

        setLoading(true);
        try {
            setPassCode(appCode);
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/v1/user/update-detail`,
                { passCode: appCode },
                {
                    withCredentials: true,
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            
            toast.success("Passcode updated successfully", {
                duration: 3000,
                icon: '✅'
            });
            setAppCode("");
            setCode(false);
        } catch (error) {
            console.error(error);
            toast.error("Failed to update passcode", {
                duration: 3000,
                icon: '❌'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 pt-24 pb-12 px-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="container mx-auto max-w-5xl"
            >
                {/* Header */}
                <motion.div 
                    initial={{ y: -20 }}
                    animate={{ y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
                        Student Management
                    </h1>
                    <p className="text-gray-600">Invite and manage your students</p>
                </motion.div>

                {!code && (
                    <>
                        {/* Action Buttons */}
                        <motion.div 
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                        >
                            <motion.button
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleSingleInvite}
                                className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                disabled={loading}
                            >
                                <FaUserPlus className="text-lg" />
                                <span>Single Invite</span>
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleBulkInvite}
                                className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                disabled={loading}
                            >
                                <FaUsers className="text-lg" />
                                <span>Bulk Invite</span>
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleSpecialInvite}
                                className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                disabled={loading}
                            >
                                <FaStar className="text-lg" />
                                <span>Special Invite</span>
                            </motion.button>
                        </motion.div>

                        {/* Students List Container */}
                        <motion.div 
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="bg-white rounded-xl shadow-md p-6 overflow-hidden mb-8"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold text-gray-800">Student List</h2>
                                <span className="px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-sm font-medium">
                                    {students.length} Total
                                </span>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {students.map((student) => (
                                    <motion.div
                                        key={student.id || student._id}
                                        whileHover={{ scale: 1.02 }}
                                        className="bg-gradient-to-br from-white to-gray-50 p-3 rounded-lg border border-gray-100 shadow-sm flex items-center gap-3"
                                    >
                                        <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                            <span className="text-indigo-600 text-sm font-medium">
                                                {(student.name || '?').charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="flex-grow min-w-0">
                                            <h3 className="text-sm font-medium text-gray-900 truncate">
                                                {student.name}
                                            </h3>
                                            <p className="text-xs text-gray-500 truncate">
                                                {student.email}
                                            </p>
                                        </div>
                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                            student.status === 'Active' || student.status === '' 
                                                ? 'bg-green-100 text-green-700' 
                                                : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                            {student.status === '' ? 'Active' : student.status}
                                        </span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}

                {code && (
                    <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg overflow-hidden md:max-w-2xl">
                        <div className="p-8">
                            <div className="flex justify-center mb-4">
                                <FaLock className="text-4xl text-indigo-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">Set up App Password</h2>
                            <p className="text-gray-600 mb-6">
                                To send email invitations, you need to create an app password for your Google account.
                            </p>

                            <div className="rounded-lg bg-indigo-50 p-4 mb-6">
                                <h3 className="font-medium text-indigo-800 mb-2">How to create an App Password:</h3>
                                <ol className="list-decimal pl-5 space-y-2 text-gray-700">
                                    <li className="flex items-start space-x-2">
                                        <span className="flex-shrink-0 mt-1 text-indigo-600"><FaCheck /></span>
                                        <span>Go to your Google Account settings</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="flex-shrink-0 mt-1 text-indigo-600"><FaLock /></span>
                                        <span>Select Security → App passwords</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="flex-shrink-0 mt-1 text-indigo-600"><FaEnvelope /></span>
                                        <span>Generate a password for 'Mail'</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="flex-shrink-0 mt-1 text-indigo-600"><FaPaste /></span>
                                        <span>Copy the 16-character password</span>
                                    </li>
                                </ol>
                            </div>

                            <div className="space-y-4">
                                <div className="relative">
                                    <FaLock className="absolute left-3 top-3.5 text-gray-400" />
                                    <input
                                        onChange={(e) => setAppCode(e.target.value)}
                                        type="password"
                                        placeholder="Enter your app password"
                                        value={appCode}
                                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300"
                                    />
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleCodeSubmit}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <FaSpinner className="animate-spin mr-2" />
                                    ) : (
                                        <FaCheck className="mr-2" />
                                    )}
                                    Save App Password
                                </motion.button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Modals */}
                <AnimatePresence>
                    {showPopup && (
                        <Modal 
                            title={bulkInvite ? "Bulk Invite Students" : "Invite Student"} 
                            onClose={handleClosePopup}
                        >
                            <form onSubmit={bulkInvite ? handleBulkInviteSubmit : handleSingleInviteSubmit} className="space-y-4">
                                <div className="relative">
                                    <FaEnvelope className="absolute left-3 top-3.5 text-gray-400" />
                                    <input
                                        onChange={(e) => setInput(e.target.value)}
                                        type={bulkInvite ? "text" : "email"}
                                        placeholder={bulkInvite ? "Enter multiple emails separated by commas" : "Enter student email"}
                                        value={input}
                                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300"
                                    />
                                </div>
                                
                                {bulkInvite && (
                                    <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-700">
                                        <p className="font-medium mb-1">Bulk Invitation Format:</p>
                                        <p>Enter multiple email addresses separated by commas</p>
                                        <p className="text-xs mt-1 text-blue-600">
                                            Example: john@example.com, maria@example.com, alex@example.com
                                        </p>
                                    </div>
                                )}

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                    type="submit"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <FaSpinner className="animate-spin mr-2" />
                                    ) : (
                                        <FaEnvelope className="mr-2" />
                                    )}
                                    {bulkInvite ? `Send ${input.split(',').filter(e => e.trim()).length} Invitations` : "Send Invitation"}
                                </motion.button>
                            </form>
                        </Modal>
                    )}

                    {special && (
                        <Modal title="Special VIP Invitation" onClose={handleSpecialClose}>
                            <form onSubmit={handleSpecialInviteSubmit} className="space-y-4">
                                <div className="relative">
                                    <FaStar className="absolute left-3 top-3.5 text-gray-400" />
                                    <input
                                        onChange={(e) => setInput(e.target.value)}
                                        type="email"
                                        placeholder="Enter VIP email address"
                                        value={input}
                                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300"
                                    />
                                </div>
                                
                                <div className="bg-yellow-50 rounded-lg p-3 text-sm text-yellow-700">
                                    <p className="font-medium">Special VIP Invitation</p>
                                    <p>This will send a personalized VIP invitation with special privileges.</p>
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-white py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                    type="submit"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <FaSpinner className="animate-spin mr-2" />
                                    ) : (
                                        <FaStar className="mr-2" />
                                    )}
                                    Send VIP Invitation
                                </motion.button>
                            </form>
                        </Modal>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

// Modal Component
const Modal = ({ children, title, onClose }) => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
        >
            <motion.div
                initial={{ scale: 0.9, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 20, opacity: 0 }}
                className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden"
            >
                <div className="flex justify-between items-center border-b border-gray-100 px-6 py-4">
                    <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FaTimes />
                    </button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </motion.div>
        </motion.div>
    );
};

// Add this helper component for the instruction steps
const StepItem = ({ icon, text }) => {
    return (
        <li className="flex items-start space-x-2">
            <span className="flex-shrink-0 mt-1 text-indigo-600">{icon}</span>
            <span>{text}</span>
        </li>
    );
};

export default TeacherInvite;
