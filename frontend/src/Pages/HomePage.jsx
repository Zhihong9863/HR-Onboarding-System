import React, { useState, useEffect } from "react";
import axios from "axios";

const HomePage = () => {
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get("http://localhost:8081/employees/profile");
                setEmployee(response.data);
            } catch (error) {
                console.error("Error fetching profile", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="w-full max-w-lg p-8 bg-white rounded-lg shadow-md">
                {employee ? (
                    <div className="text-center">
                        <h1 className="text-3xl font-bold mb-4">Welcome, {employee.preferredName || employee.username}!</h1>
                        <p className="text-gray-700">First Name: {employee.firstName}</p>
                        <p className="text-gray-700">Last Name: {employee.lastName}</p>
                        <p className="text-gray-700">Cell Phone: {employee.cellPhone}</p>
                    </div>
                ) : (
                    <h2 className="text-center text-red-500">No Employee Data Found</h2>
                )}
            </div>
        </div>
    );
};

export default HomePage;
