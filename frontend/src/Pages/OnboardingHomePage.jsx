import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const OnboardingHomePage = () => {
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { user } = useAuth();
    const employeeId = user ? user.employeeId : null;

    useEffect(() => {
        if (!employeeId) {
            setLoading(false);
            return;
        }
        axios
            .get(`http://localhost:8082/applications/employee/${employeeId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            })
            .then((res) => setApplication(res.data))
            .catch((err) => {
                console.error("Error fetching application:", err);
                setApplication(null);
            })
            .finally(() => setLoading(false));
    }, [employeeId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <p className="text-gray-600">Loading...</p>
            </div>
        );
    }

    const handleStartApplication = () => {
        navigate("/onboarding/form");
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 to-indigo-300 p-4">
            {application ? (
                <>
                    {application.status === "PENDING" && (
                        <div className="bg-white p-6 rounded shadow-md text-center">
                            <h2 className="text-2xl font-bold mb-4">Application Pending</h2>
                            <p>Please wait for HR to review your application.</p>
                            <button
                                onClick={() => navigate("/onboarding/form")}
                                className="mt-4 px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                View/Update Application
                            </button>
                        </div>
                    )}
                    {application.status === "REJECTED" && (
                        <div className="bg-white p-6 rounded shadow-md text-center">
                            <h2 className="text-2xl font-bold mb-4 text-red-600">
                                Application Rejected
                            </h2>
                            <p>{application.comment}</p>
                            <button
                                onClick={() => navigate("/onboarding/form")}
                                className="mt-4 px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Modify &amp; Resubmit
                            </button>
                        </div>
                    )}
                    {application.status === "APPROVED" && (
                        <div className="bg-white p-6 rounded shadow-md text-center">
                            <h2 className="text-2xl font-bold mb-4 text-green-600">
                                Application Approved
                            </h2>
                            <button
                                onClick={() => navigate("/home")}
                                className="mt-4 px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                            >
                                Go to Home
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div className="bg-white p-6 rounded shadow-md text-center">
                    <h2 className="text-2xl font-bold mb-4">No Application Found</h2>
                    <p>You have not submitted your onboarding application yet.</p>
                    <button
                        onClick={handleStartApplication}
                        className="mt-4 px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Start Application
                    </button>
                </div>
            )}
        </div>
    );
};

export default OnboardingHomePage;
