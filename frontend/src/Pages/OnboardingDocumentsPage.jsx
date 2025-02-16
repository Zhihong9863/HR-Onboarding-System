import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const OnboardingDocumentsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);

    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");

    const employeeId = user?.employeeId;

    // ------------------- Load digitad_document and application -------------------
    const fetchDocuments = async () => {
        const res = await fetch(`http://localhost:8082/documents/employee/${employeeId}`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("jwt")}`,
            },
        });
        if (!res.ok) throw new Error("Failed to fetch documents");
        return await res.json();
    };

    const fetchApplication = async () => {
        const res = await fetch(`http://localhost:8082/applications/employee/${employeeId}`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("jwt")}`,
            },
        });
        if (res.ok) {
            return await res.json(); // { status: PENDING/REJECTED/APPROVED/DRAFT, ... }
        }

        return null;
    };

    useEffect(() => {
        if (!employeeId) {
            setLoading(false);
            return;
        }
        Promise.all([fetchDocuments(), fetchApplication()])
            .then(([docs, app]) => {
                setDocuments(docs);
                setApplication(app); // null if no record
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [employeeId]);

    // ------------------- Upload files => employee-service => S3 => digital_document -------------------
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
            // 1) Upload to employee-service => S3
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

            // 2) Insert digitad_document again
            const docBody = {
                employeeId,
                title,
                path: fileUrl,
                description: "Uploaded from OnboardingDocumentsPage",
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

            const updatedDocs = await fetchDocuments();
            setDocuments(updatedDocs);
            setFile(null);
            setTitle("");
        } catch (err) {
            setError(err.message);
        }
    };

    // ------------------- Click 'Submit All'=>Submit the entire Onboarding=>PENDING -------------------
    const handleSubmitAll = async () => {
        try {
            let url = "http://localhost:8082/applications";
            let method = "POST";

            if (application) {

                if (application.status === "PENDING" || application.status === "APPROVED") {
                    setError("Application is already PENDING or APPROVED. Can't resubmit.");
                    return;
                } else if (application.status === "REJECTED" || application.status === "DRAFT") {

                    url = `http://localhost:8082/applications/employee/${employeeId}`;
                    method = "PUT";
                }
            }

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: JSON.stringify({
                    employeeId,
                    status: "PENDING",
                    applicationType: "Onboarding",
                    comment: "",
                }),
            });
            if (!res.ok) {
                throw new Error(await res.text());
            }

            // Submission successful=>Return/onboarding=>PENDING displayed
            navigate("/onboarding");
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    // ------------------- Determine whether it is read-only or editable -------------------
    // According to requirements: REJECTED or DRAFT=>editable; Other situations (PENDING/APPROVED/no record)=>Read only
    let readOnly = true;
    if (application && (application.status === "REJECTED" || application.status === "DRAFT")) {
        readOnly = false;
    }

    // ------------------- Rendering -------------------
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
                                    <span className="text-gray-500 text-sm">
                                        ({doc.description})
                                    </span>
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

                {/* If editable (i.e. DRAFT or REJECTED), display upload form */}
                {!readOnly && (
                    <form onSubmit={handleUpload} className="mb-4">
                        <label className="block mb-2 font-medium">Document Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full p-2 border rounded mb-4"
                            placeholder="e.g. Additional doc"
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
                )}

                {/* Submit All button: only appears in DRAFT or REJECTED state */}
                {(!application || application.status === "DRAFT" || application.status === "REJECTED") && (
                    <div className="text-center">
                        <button
                            onClick={handleSubmitAll}
                            className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                            Submit All (Finish Onboarding)
                        </button>
                    </div>
                )}

                {application && application.status === "PENDING" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is PENDING. Documents are read-only.
                        </p>
                    </div>
                )}
                {application && application.status === "APPROVED" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is APPROVED. Documents are read-only.
                        </p>
                    </div>
                )}
                {application && application.status === "DRAFT" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is in DRAFT status. You can upload or edit documents
                            before submitting all.
                        </p>
                    </div>
                )}
                {application && application.status === "REJECTED" && (
                    <div className="mt-4">
                        <p className="text-red-600">
                            Your application is REJECTED. Please fix your personal information or
                            upload missing documents.
                        </p>
                        <button
                            onClick={() => navigate("/onboarding/form")}
                            className="mt-2 px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            Edit Personal Info
                        </button>
                    </div>
                )}
                {!application && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            No application record yet. Documents are read-only.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OnboardingDocumentsPage;
