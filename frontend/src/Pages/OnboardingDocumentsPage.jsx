import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const OnboardingDocumentsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [applicationStatus, setApplicationStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");

    const employeeId = user?.employeeId;

    // Fetch documents from application-service
    const fetchDocuments = async () => {
        try {
            const res = await fetch(`http://localhost:8082/documents/employee/${employeeId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            });
            if (!res.ok) throw new Error("Failed to fetch documents");
            const data = await res.json();
            setDocuments(data);
        } catch (err) {
            setError(err.message);
        }
    };

    // Fetch application status from application-service
    const fetchApplicationStatus = async () => {
        try {
            const res = await fetch(`http://localhost:8082/applications/employee/${employeeId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            });
            if (res.ok) {
                const appData = await res.json();
                setApplicationStatus(appData.status);
            }
        } catch (err) {
            console.error("Failed to fetch application status:", err);
        }
    };

    useEffect(() => {
        if (!employeeId) {
            setLoading(false);
            return;
        }
        Promise.all([fetchDocuments(), fetchApplicationStatus()])
            .then(() => setLoading(false))
            .catch(() => setLoading(false));
    }, [employeeId]);

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setError("Please select a file");
            return;
        }
        if (!title) {
            setError("Please enter a title");
            return;
        }
        setError("");
        try {
            // Upload file to employee-service
            const formData = new FormData();
            formData.append("file", file);
            const uploadRes = await fetch(`http://localhost:8081/employees/upload/${employeeId}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: formData,
            });
            if (!uploadRes.ok) {
                throw new Error(await uploadRes.text());
            }
            const uploadData = await uploadRes.json();
            const fileUrl = uploadData.fileUrl;

            // Create document record in application-service
            const docBody = {
                employeeId: employeeId,
                title,
                path: fileUrl,
                description: "Uploaded from Documents Page"
            };
            const docRes = await fetch("http://localhost:8082/documents", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: JSON.stringify(docBody),
            });
            if (!docRes.ok) {
                throw new Error(await docRes.text());
            }
            await fetchDocuments();
            setFile(null);
            setTitle("");
        } catch (err) {
            setError(err.message);
        }
    };

    // "Submit All" changes status from DRAFT to PENDING
    const handleSubmitAll = async () => {
        try {
            const res = await fetch(`http://localhost:8082/applications/employee/${employeeId}/submit-docs`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                }
            });
            if (!res.ok) {
                throw new Error(await res.text());
            }
            // After submission, redirect to OnboardingHomePage (which will show pending status)
            navigate("/onboarding");
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4">
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <h2 className="text-2xl font-bold mb-4 text-center">Onboarding Documents</h2>
                {error && <p className="text-red-600 mb-2">{error}</p>}

                <h3 className="text-xl font-semibold mb-2">Your Documents</h3>
                {documents.length === 0 ? (
                    <p className="text-gray-600">No documents found.</p>
                ) : (
                    <ul className="mb-6">
                        {documents.map((doc) => (
                            <li key={doc.id} className="mb-2 flex items-center justify-between">
                                <div>
                                    <span className="font-medium">{doc.title}</span>{" "}
                                    <span className="text-gray-500 text-sm">({doc.description})</span>
                                </div>
                                <a
                                    href={doc.path}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 underline"
                                >
                                    Download
                                </a>
                            </li>
                        ))}
                    </ul>
                )}

                {applicationStatus === "DRAFT" || applicationStatus === "REJECTED" ? (
                    <form onSubmit={handleUpload} className="mb-4">
                        <label className="block mb-2 font-medium">Document Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full p-2 border rounded mb-4"
                            placeholder="e.g. Driver License"
                        />

                        <label className="block mb-2 font-medium">Select File</label>
                        <input
                            type="file"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                            className="w-full p-2 border rounded mb-4"
                        />

                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            Upload
                        </button>
                    </form>
                ) : (
                    <p className="text-gray-700 mb-4 text-center">
                        Your documents have been submitted and cannot be modified.
                    </p>
                )}

                {(applicationStatus === "DRAFT" || applicationStatus === "REJECTED") && (
                    <div className="text-center">
                        <button
                            onClick={handleSubmitAll}
                            className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                            Submit All (Finish Onboarding)
                        </button>
                    </div>
                )}

                {applicationStatus === "PENDING" && (
                    <div className="text-center">
                        <button
                            onClick={() => navigate("/onboarding")}
                            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            View Submitted Documents
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OnboardingDocumentsPage;
