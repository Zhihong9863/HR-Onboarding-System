import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

/**
 * OnboardingDocumentsPage -
 *
 * dependency：Display and manage documents required for onboarding (temp&final).
 * -  8081 (employee-service)：
 *    - GET /employees/{employeeId}/list-temp      -> List the files under temp/{employeeId}/in S3
 *    - POST /employees/{employeeId}/upload-temp   -> Upload files to temp
 *    - DELETE /employees/{employeeId}/delete-temp -> Delete files in temp
 *    - GET /employees/{employeeId}/presign?key=...-> Generate download link for S3 key
 *    - POST /employees/{employeeId}/move-temp-to-final -> Move the temp file to final and insert it into the DB
 * -  8082 (application-service):
 *    - GET  /documents/employee/{employeeId} -> Return the final document (digitad_document table)
 *    - GET  /applications/employee/{employeeId} -> Return to application
 *    - POST/PUT /applications(...) -> Modify application status
 */
const OnboardingDocumentsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const employeeId = user?.employeeId;

    const [finalDocs, setFinalDocs] = useState([]);

    const [tempDocs, setTempDocs] = useState([]);

    const [application, setApplication] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [newFile, setNewFile] = useState(null);
    const [newFileTitle, setNewFileTitle] = useState("");

    // ------------------- loading finalDocs + tempDocs + application -------------------
    useEffect(() => {
        if (!employeeId) {
            setLoading(false);
            return;
        }

        // 1) obtain final docs (8080)
        const fetchFinalDocs = async () => {
            const res = await fetch(`http://localhost:8080/documents/employee/${employeeId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            });
            if (!res.ok) throw new Error("Failed to fetch final docs");
            return await res.json(); // [{id, employeeId, title, path, description, ...}, ...]
        };

        // 2) obtain application (8080)
        const fetchApplication = async () => {
            const res = await fetch(`http://localhost:8080/applications/employee/${employeeId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            });
            return res.ok ? res.json() : null;
        };

        // 3) obtain temp docs (8080)
        const fetchTempDocs = async () => {

            // return format：[{ key, fileName, presignedUrl, title?, size?, lastModified? }, ...]
            const res = await fetch(`http://localhost:8080/employees/${employeeId}/list-temp`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            });
            if (!res.ok) throw new Error("Failed to fetch temp docs");
            return await res.json();
        };

        Promise.all([fetchFinalDocs(), fetchApplication(), fetchTempDocs()])
            .then(([finalArr, app, tempArr]) => {
                setFinalDocs(finalArr);
                setApplication(app);
                setTempDocs(tempArr);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [employeeId]);

    // ------------------- Add new file=>Upload to temp=>Update tempDocs -------------------
    const handleAddPendingFile = async (e) => {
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

        try {
            // call POST /employees/{employeeId}/upload-temp
            const formData = new FormData();
            formData.append("file", newFile);
            const res = await fetch(`http://localhost:8080/employees/${employeeId}/upload-temp`, {
                method: "POST",
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
                body: formData,
            });
            if (!res.ok) throw new Error("Failed to upload file to temp");
            const data = await res.json(); // { fileUrl: '...' }

            // The backend only returns presetedURL, and we need to construct the key=>"temp/employeeId/filename"
            const filename = newFile.name;
            const key = `temp/${employeeId}/${filename}`;

            setTempDocs((prev) => [
                ...prev,
                {
                    key,
                    fileName: filename,
                    presignedUrl: data.fileUrl,
                    title: newFileTitle,
                },
            ]);

            setNewFile(null);
            setNewFileTitle("");
            e.target.reset && e.target.reset();
        } catch (err) {
            setError(err.message);
        }
    };

    // ------------------- Remove temp file=>Call delete temp=>Update tempDocs -------------------
    const handleRemoveTempFile = async (fileKey) => {
        try {
            // DELETE /employees/{employeeId}/delete-temp?key=...
            const url = `http://localhost:8080/employees/${employeeId}/delete-temp?key=${encodeURIComponent(fileKey)}`;
            const res = await fetch(url, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            });
            if (!res.ok) throw new Error("Failed to delete temp file");

            setTempDocs((prev) => prev.filter((t) => t.key !== fileKey));
        } catch (err) {
            setError(err.message);
        }
    };

    // ------------------- final submit => move-temp-to-final => application => PENDING -------------------
    const handleSubmitAll = async () => {
        try {
            // 1) Construct a list of files to be moved
            const filesToMove = tempDocs.map((t) => ({
                tempKey: t.key,
                title: t.title || t.fileName,
            }));

            // 2) POST /employees/{employeeId}/move-temp-to-final
            const moveRes = await fetch(`http://localhost:8080/employees/${employeeId}/move-temp-to-final`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: JSON.stringify(filesToMove),
            });
            if (!moveRes.ok) {
                throw new Error(await moveRes.text());
            }
            // After successful movement, clear tempDocs
            setTempDocs([]);

            // 3) update application => PENDING
            let url = "http://localhost:8080/applications";
            let method = "POST";
            if (application) {
                if (application.status === "PENDING" || application.status === "APPROVED") {
                    setError("Application is already PENDING or APPROVED");
                    return;
                } else if (application.status === "REJECTED" || application.status === "DRAFT") {
                    url = `http://localhost:8080/applications/employee/${employeeId}`;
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
            navigate("/onboarding");
        } catch (err) {
            setError(err.message);
        }
    };

    // ------------------- Download final document=>Call preset=>window.open -------------------
    const handleDownload = async (key) => {
        try {
            // GET /employees/{employeeId}/presign?key=final/employeeId/xxx
            const url = `http://localhost:8080/employees/${employeeId}/presign?key=${encodeURIComponent(key)}`;
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            });
            if (!res.ok) throw new Error("Failed to get presigned url");
            const data = await res.json(); // { presignedUrl: '...' }
            window.open(data.presignedUrl, "_blank");
        } catch (err) {
            setError(err.message);
        }
    };

    // ------------------- Read only logic: temp can only be added/removed if application.status=REJECTED/DRAFT -------------------
    let readOnly = true;
    if (application && (application.status === "REJECTED" || application.status === "DRAFT")) {
        readOnly = false;
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4">
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <h2 className="text-2xl font-bold mb-4 text-center">Onboarding Documents</h2>
                {error && <p className="text-red-600 mb-2">{error}</p>}

                {/* Final Docs */}
                <h3 className="text-xl font-semibold mb-2">Existing Documents (Final)</h3>
                {finalDocs.length === 0 ? (
                    <p className="text-gray-600">No final documents found.</p>
                ) : (
                    <ul className="mb-6">
                        {finalDocs.map((doc) => (
                            <li key={doc.id} className="mb-2 flex items-center justify-between">
                                <div>
                                    <span className="font-medium">{doc.title}</span>{" "}
                                    <span className="text-gray-500 text-sm">({doc.description})</span>
                                </div>
                                {/*  handleDownload(doc.path) */}
                                <button
                                    onClick={() => handleDownload(doc.path)}
                                    className="text-blue-600 underline"
                                >
                                    Download
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {/* Temp Docs */}
                {!readOnly && (
                    <>
                        <h3 className="text-xl font-semibold mb-2">New Documents (Temp)</h3>
                        {tempDocs.length === 0 ? (
                            <p className="text-gray-600 mb-4">No temp documents yet.</p>
                        ) : (
                            <ul className="mb-4">
                                {tempDocs.map((t) => (
                                    <li key={t.key} className="flex items-center justify-between mb-2">
                                        <div>
                                            <span className="font-medium">{t.title || t.fileName}</span>{" "}
                                            {/* Preview link */}
                                            <a
                                                href={t.presignedUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-blue-600 underline ml-2"
                                            >
                                                Preview
                                            </a>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveTempFile(t.key)}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            Remove
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {/* Add new doc form */}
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

                {/* Submit All */}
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

                {application?.status === "PENDING" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is PENDING. Documents are read-only.
                        </p>
                    </div>
                )}
                {application?.status === "APPROVED" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is APPROVED. Documents are read-only.
                        </p>
                    </div>
                )}
                {application?.status === "DRAFT" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is in DRAFT status. You can add new documents before submitting all.
                        </p>
                    </div>
                )}
                {application?.status === "REJECTED" && (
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
