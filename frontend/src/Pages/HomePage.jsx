import React, { useState, useEffect } from "react";
import axios from "axios";

const HomePage = () => {
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get("http://localhost:8081/employees/profile/2");
                setEmployee(response.data);
            } catch (error) {
                console.error("Error fetching profile", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-indigo-300">
            <div className="w-full max-w-lg p-8 bg-white rounded-lg shadow-lg">
                {loading ? (
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                        <p className="mt-3 text-gray-600">Loading...</p>
                    </div>
                ) : employee ? (
                    <div className="text-center">
                        <h1 className="text-3xl font-extrabold text-gray-800 mb-4">
                            Welcome, {employee.preferredName || employee.username}!
                        </h1>
                        <div className="bg-gray-100 p-4 rounded-md shadow-md">
                            <p className="text-gray-700 font-medium">
                                <span className="font-bold text-gray-900">First Name:</span> {employee.firstName}
                            </p>
                            <p className="text-gray-700 font-medium">
                                <span className="font-bold text-gray-900">Last Name:</span> {employee.lastName}
                            </p>
                            <p className="text-gray-700 font-medium">
                                <span className="font-bold text-gray-900">Cell Phone:</span> {employee.cellPhone}
                            </p>
                        </div>
                        <button
                            onClick={() => window.location.href = "/profile/2"}
                            className="mt-6 px-6 py-2 text-white bg-blue-500 rounded hover:bg-blue-600 transition-all">
                            View Profile
                        </button>
                    </div>
                ) : (
                        <h2 className="text-center text-red-500 font-semibold">No Employee Data Found</h2>
                    )}
            </div>
        </div>
    );
};

export default HomePage;
