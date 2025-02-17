import React from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaPassport, FaHome } from "react-icons/fa";

const HomePage = () => {
    const navigate = useNavigate();

    const sections = [
        { title: "Profile", icon: <FaUser className="text-blue-500 text-4xl" />, route: "/profile/1" },
        { title: "Visa Status Management", icon: <FaPassport className="text-green-500 text-4xl" />, route: "/visa-status" },
        { title: "Housing", icon: <FaHome className="text-yellow-500 text-4xl" />, route: "/housing" }
    ];

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Welcome to Your Dashboard</h1>
            <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
                {sections.map((section, index) => (
                    <div
                        key={index}
                        className="w-64 h-48 bg-white rounded-lg shadow-md flex flex-col items-center justify-center cursor-pointer transition-transform transform hover:scale-105"
                        onClick={() => navigate(section.route)}
                    >
                        {section.icon}
                        <h2 className="mt-4 text-lg font-semibold text-gray-700">{section.title}</h2>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HomePage;
