import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const OnboardingHomePage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const employeeId = user?.employeeId;

    // ------------------- Load the current user's application -------------------
    const fetchAllData = async () => {
        setLoading(true);
        let newApplication = null;
        try {
            // 1) Onboarding application from application-service
            const appRes = await axios.get(`http://localhost:8082/applications/employee/${employeeId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            });
            newApplication = appRes.data;

            setApplication(newApplication);
        } catch (err) {
            if (err.response && err.response.status === 404) {
                setApplication(null);
            } else {
                console.error("Error fetching application:", err);
                setError("Failed to load application");
            }
        } finally {
            setLoading(false);
        }
        return newApplication;
    };

    useEffect(() => {
        if (employeeId) {
            fetchAllData();
        } else {
            setLoading(false);
        }
    }, [employeeId]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <p className="text-gray-600">Loading...</p>
            </div>
        );
    }

    if (!employeeId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <p className="text-gray-600">You must login first.</p>
            </div>
        );
    }

    const handleStartApplication = () => {
        navigate("/onboarding/form");
    };

    // ------------------- Refresh button logic -------------------
    const handleRefresh = async () => {
        const newAppData = await fetchAllData();
        if (newAppData && newAppData.status === "APPROVED") {
            navigate("/home");
        }
    };

    // ------------------- No application record => Display 'No record' UI -------------------
    if (!application) {
        return (
            <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
                <div className="bg-white w-full max-w-md p-6 rounded shadow-md text-center">
                    <h2 className="text-2xl font-bold mb-4">No Application Found</h2>
                    <p className="mb-4">You have not submitted your onboarding application yet.</p>
                    <button
                        onClick={handleStartApplication}
                        className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Start Application
                    </button>
                </div>
            </div>
        );
    }

    // ------------------- Otherwise, render based on status -------------------
    const { status, comment } = application;

    return (
        <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center justify-center">
            <div className="bg-white w-full max-w-md p-6 rounded shadow-md text-center mb-4">
                {status === "DRAFT" && (
                    <>
                        <h2 className="text-2xl font-bold mb-4 text-orange-600">
                            Application In Progress (DRAFT)
                        </h2>
                        <p className="mb-4">
                            You have partially completed your application. Please review your
                            documents and submit them.
                        </p>
                        <button
                            onClick={() => navigate("/onboarding/documents")}
                            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            Go to Documents
                        </button>
                    </>
                )}

                {status === "PENDING" && (
                    <>
                        <h2 className="text-2xl font-bold mb-4 text-blue-600">
                            Application Pending
                        </h2>
                        <p className="mb-4">Please wait for HR to review your application.</p>
                        <button
                            onClick={() => navigate("/onboarding/documents")}
                            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            View Submitted Documents
                        </button>
                    </>
                )}

                {status === "REJECTED" && (
                    <>
                        <h2 className="text-2xl font-bold mb-4 text-red-600">Application Rejected</h2>
                        <p className="mb-4">
                            {comment || "Your application was rejected. Please modify and resubmit."}
                        </p>
                        <div className="flex justify-center space-x-4">
                            <button
                                onClick={() => navigate("/onboarding/form")}
                                className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Edit Personal Info
                            </button>
                            <button
                                onClick={() => navigate("/onboarding/documents")}
                                className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Modify Documents
                            </button>
                        </div>
                    </>
                )}

                {status === "APPROVED" && (
                    <>
                        <h2 className="text-2xl font-bold mb-4 text-green-600">
                            Application Approved
                        </h2>
                        <p className="mb-4">You can now access the home page.</p>
                        <button
                            onClick={() => navigate("/home")}
                            className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                            Go to Home
                        </button>
                    </>
                )}
            </div>
            {/* refresh */}
            <button
                onClick={handleRefresh}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
                Refresh Status
            </button>
        </div>
    );
};

export default OnboardingHomePage;