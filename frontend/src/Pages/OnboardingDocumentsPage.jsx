import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const OnboardingDocumentsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Existing documents loaded from backend (already uploaded)
    const [documents, setDocuments] = useState([]);
    // Application object loaded from backend
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // State for new files pending upload (not yet uploaded to S3)
    // Each item: { file: File object, title: string }
    const [pendingFiles, setPendingFiles] = useState([]);
    // Local state for new file input (title and file)
    const [newFileTitle, setNewFileTitle] = useState("");
    const [newFile, setNewFile] = useState(null);

    const employeeId = user?.employeeId;

    // ------------------- Load existing digital_documents and application -------------------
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
        // If 404, no record exists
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
                setApplication(app);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [employeeId]);

    // ------------------- Add a pending file (do not upload immediately) -------------------
    const handleAddPendingFile = (e) => {
        e.preventDefault();
        if (!newFile) {
            setError("Please select a file");
            return;
        }
        if (!newFileTitle) {
            setError("Please enter a title for the document");
            return;
        }
        setError("");
        // Add to pendingFiles list
        setPendingFiles((prev) => [...prev, { file: newFile, title: newFileTitle }]);
        // Reset local inputs
        setNewFile(null);
        setNewFileTitle("");
        // Reset the file input value manually if needed
        e.target.reset && e.target.reset();
    };

    // ------------------- Remove a pending file -------------------
    const handleRemovePendingFile = (index) => {
        setPendingFiles((prev) => prev.filter((_, i) => i !== index));
    };

    // ------------------- Upload a single file to S3 -------------------
    const uploadFileToS3 = async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch(`http://localhost:8081/employees/upload/${employeeId}`, {
            method: "POST",
            body: formData,
            headers: {
                Authorization: `Bearer ${localStorage.getItem("jwt")}`,
            },
        });
        if (!res.ok) {
            throw new Error(await res.text());
        }
        const data = await res.json();
        return data.fileUrl; // Return the S3 URL
    };

    // ------------------- Handle "Submit All" -------------------
    const handleSubmitAll = async () => {
        try {
            // First, process pendingFiles: upload each to S3 and create digital_document record
            for (const pending of pendingFiles) {
                const fileUrl = await uploadFileToS3(pending.file);
                const docBody = {
                    employeeId,
                    title: pending.title,
                    path: fileUrl,
                    description: "Uploaded from OnboardingDocumentsPage (new pending file)",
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
            }
            // Clear pendingFiles after successful upload
            setPendingFiles([]);

            // Next, update (or create) the application to set status to PENDING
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
            const appRes = await fetch(url, {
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
            if (!appRes.ok) {
                throw new Error(await appRes.text());
            }
            // After submission, navigate to OnboardingHomePage
            navigate("/onboarding");
        } catch (err) {
            setError(err.message);
        }
    };

    // ------------------- Determine if the page is read-only -------------------
    // According to requirements: if application status is PENDING/APPROVED or no record, then read-only.
    // Only in REJECTED or DRAFT state, user can add new files.
    let readOnly = true;
    if (application && (application.status === "REJECTED" || application.status === "DRAFT")) {
        readOnly = false;
    }

    // ------------------- Render file preview -------------------
    const renderFilePreview = (fileUrl) => {
        if (!fileUrl) return null;
        const lowerUrl = fileUrl.toLowerCase();
        if (
            lowerUrl.endsWith(".jpg") ||
            lowerUrl.endsWith(".jpeg") ||
            lowerUrl.endsWith(".png") ||
            lowerUrl.endsWith(".gif")
        ) {
            return (
                <img
                    src={fileUrl}
                    alt="Preview"
                    className="h-24 w-24 object-cover rounded border"
                />
            );
        }
        return (
            <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
            >
                Preview File
            </a>
        );
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4">
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <h2 className="text-2xl font-bold mb-4 text-center">Onboarding Documents</h2>
                {error && <p className="text-red-600 mb-2">{error}</p>}

                <h3 className="text-xl font-semibold mb-2">Existing Documents</h3>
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

                {/* Section for pending new documents (editable) */}
                {!readOnly && (
                    <>
                        <h3 className="text-xl font-semibold mb-2">New Documents (Pending Upload)</h3>
                        {pendingFiles.length === 0 ? (
                            <p className="text-gray-600 mb-4">
                                No new documents added yet.
                            </p>
                        ) : (
                            <ul className="mb-4">
                                {pendingFiles.map((pending, index) => (
                                    <li key={index} className="flex items-center justify-between mb-2">
                                        <div>
                                            <span className="font-medium">{pending.title}</span>
                                        </div>
                                        <button
                                            onClick={() => handleRemovePendingFile(index)}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            Remove
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {/* Form to add a new pending document */}
                        <form onSubmit={handleAddPendingFile} className="mb-4">
                            <div className="mb-2">
                                <label className="block text-sm font-medium mb-1">Document Title</label>
                                <input
                                    type="text"
                                    value={newFileTitle}
                                    onChange={(e) => setNewFileTitle(e.target.value)}
                                    className="w-full p-2 border rounded"
                                    placeholder="e.g. Additional doc"
                                />
                            </div>
                            <div className="mb-2">
                                <label className="block text-sm font-medium mb-1">Select File</label>
                                <input
                                    type="file"
                                    onChange={(e) => setNewFile(e.target.files?.[0] || null)}
                                    className="w-full p-2 border rounded"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Add Document
                            </button>
                        </form>
                    </>
                )}

                {/* "Submit All" button: Only appears in DRAFT or REJECTED state */}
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

                {/* Display status messages for PENDING, APPROVED */}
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
                            Your application is in DRAFT status. You can add new documents before submitting all.
                        </p>
                    </div>
                )}
                {application && application.status === "REJECTED" && (
                    <div className="mt-4">
                        <p className="text-red-600">
                            Your application is REJECTED. Please fix your personal information or add missing documents.
                        </p>
                        <button
                            onClick={() => navigate("/onboarding/form")}
                            className="mt-2 px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            Edit Personal Info
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OnboardingDocumentsPage;
