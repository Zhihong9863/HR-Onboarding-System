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

    // 加载当前用户的 application
    useEffect(() => {
        if (!employeeId) {
            setLoading(false);
            return;
        }
        axios
            .get(`http://localhost:8082/applications/employee/${employeeId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            })
            .then((res) => setApplication(res.data))
            .catch((err) => {
                // 如果后端返回404，说明没有记录 => application 设为 null
                if (err.response && err.response.status === 404) {
                    setApplication(null);
                } else {
                    console.error("Error fetching application:", err);
                    setError("Failed to load application");
                }
            })
            .finally(() => setLoading(false));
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
        // 用户尚无 application => 去表单
        navigate("/onboarding/form");
    };

    // 无 application 记录 => 显示“无记录”UI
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

    // 否则有记录 => 根据 status
    const { status, comment } = application;

    return (
        <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
            <div className="bg-white w-full max-w-md p-6 rounded shadow-md text-center">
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
                        <h2 className="text-2xl font-bold mb-4 text-red-600">
                            Application Rejected
                        </h2>
                        <p className="mb-4">
                            {comment || "Your application was rejected. Please modify and resubmit."}
                        </p>
                        <button
                            onClick={() => navigate("/onboarding/documents")}
                            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            Modify &amp; Resubmit
                        </button>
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
        </div>
    );
};

export default OnboardingHomePage;
