import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function HRApplicationViewPage() {
    const { employeeId } = useParams();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    // Overall application
    const [application, setApplication] = useState(null);
    const [appComment, setAppComment] = useState(""); // For Approve/Reject comment

    // Employee basic info
    const [employee, setEmployee] = useState(null);

    // Onboarding documents (final docs from 8080)
    const [finalDocs, setFinalDocs] = useState([]);

    // Visa workflow
    const [visaWorkflow, setVisaWorkflow] = useState([]);

    // For storing feedback for each doc if user clicks "Reject" (Visa docs)
    // e.g. { "OPT Receipt": "Document is blurry", "I-983": "Missing signature", ... }
    const [docFeedback, setDocFeedback] = useState({});

    // ---------- Fetch Data ----------
    const fetchAllData = async () => {
        setLoading(true);
        try {
            // 1) Onboarding application from application-service
            const appRes = await fetch(`http://localhost:8080/applications/employee/${employeeId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            });
            if (!appRes.ok) {
                throw new Error(`Failed to fetch application, code: ${appRes.status}`);
            }
            const appData = await appRes.json();

            // 2) Employee profile from employee-service
            const empRes = await fetch(`http://localhost:8080/employees/profile/${employeeId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            });
            if (!empRes.ok) {
                throw new Error(`Failed to fetch employee profile, code: ${empRes.status}`);
            }
            const empData = await empRes.json();

            // 3) Onboarding Documents (final docs) from application-service
            const docsRes = await fetch(`http://localhost:8080/documents/employee/${employeeId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            });
            if (!docsRes.ok) {
                throw new Error(`Failed to fetch final docs, code: ${docsRes.status}`);
            }
            const docsData = await docsRes.json(); // array of { id, employeeId, title, path, ... }

            // 4) Visa workflow (via application-service Feign -> employee-service)
            const visaRes = await fetch(`http://localhost:8080/hr/visa-status/${employeeId}/workflow`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            });
            if (!visaRes.ok) {
                throw new Error(`Failed to fetch visa workflow, code: ${visaRes.status}`);
            }
            const visaData = await visaRes.json();

            setApplication(appData);
            setAppComment(appData.comment || "");
            setEmployee(empData);
            setFinalDocs(docsData);
            setVisaWorkflow(visaData);
        } catch (err) {
            console.error("Error fetching data in HRApplicationViewPage:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (employeeId) {
            fetchAllData();
        }
    }, [employeeId]);

    // ---------- Application Approve / Reject ----------
    const sendApprovalEmail = async (subject, email, reason) => {
        try {
            const formData = new FormData();
            formData.append("subject", subject);
            formData.append("email", email);
            formData.append("Reason", reason);

            const response = await fetch("http://localhost:8090/auth/sendRejection", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: formData,
            });
            if (!response.ok) {
                const txt = await response.text();
                throw new Error(txt || `Failed to send rejection email, code: ${response.status}`);
            }
            console.log("Rejection email sent successfully");
        } catch (error) {
            console.error("Error sending rejection email:", error);
            alert("Failed to send rejection email: " + error.message);
        }
    };

    const handleAppApprove = async () => {

        const approvalComment = appComment || "Application is approved.";
        await updateApplication("APPROVED", approvalComment);

        const subject = "Your Registration Request Approved";
        const reason = "Congratulations! Your registration request has been approved.";
        if (employee && employee.email) {
            await sendApprovalEmail(subject, employee.email, reason);
        } else {
            console.error("Employee email not found");
        }
    };

    const handleAppReject = async () => {
        let reason = appComment;
        if (!reason) {
            reason = prompt("Please enter the reason for rejection", "Missing documents");
            if (!reason) {
                alert("Rejection cancelled.");
                return;
            }
            setAppComment(reason);
        }
        await updateApplication("REJECTED", reason);
        const subject = "Your Registration Request Rejected";
        if (employee && employee.email) {
            await sendRejectionEmail(subject, employee.email, reason);
        } else {
            console.error("Employee email not found");
        }
    };

    const sendRejectionEmail = async (subject, email, reason) => {
        try {
            const formData = new FormData();
            formData.append("subject", subject);
            formData.append("email", email);
            formData.append("Reason", reason);

            const response = await fetch("http://localhost:8090/auth/sendRejection", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: formData,
            });
            if (!response.ok) {
                const txt = await response.text();
                throw new Error(txt || `Failed to send rejection email, code: ${response.status}`);
            }
            console.log("Rejection email sent successfully");
        } catch (error) {
            console.error("Error sending rejection email:", error);
            alert("Failed to send rejection email: " + error.message);
        }
    };

    const updateApplication = async (newStatus, comment) => {
        try {
            const res = await fetch(`http://localhost:8080/applications/employee/hr/${employeeId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: JSON.stringify({
                    status: newStatus,
                    comment: comment,
                    applicationType: application.applicationType || "Onboarding",
                }),
            });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(txt || `Failed to update application, code: ${res.status}`);
            }
            alert(`Application updated to: ${newStatus}`);
            fetchAllData();
        } catch (error) {
            console.error("Error updating application:", error);
            alert(error.message);
        }
    };

    // ---------- Visa Doc Approve / Reject ----------
    const handleDocApprove = async (docType) => {
        await updateVisaDocStatus(docType, "APPROVED", "");
    };

    const handleDocReject = async (docType) => {
        const feedback = docFeedback[docType] || "";
        if (!feedback) {
            alert("Please enter the HR feedback for rejection.");
            return;
        }
        await updateVisaDocStatus(docType, "REJECTED", feedback);
    };

    const updateVisaDocStatus = async (docType, newStatus, feedback) => {
        try {
            const payload = { status: newStatus };
            if (newStatus === "REJECTED") {
                payload.hrFeedback = feedback;
            }
            const res = await fetch(
                `http://localhost:8080/hr/visa-status/${employeeId}/${encodeURIComponent(docType)}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    },
                    body: JSON.stringify(payload),
                }
            );
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(txt || `Failed to update doc, code: ${res.status}`);
            }
            alert(`${docType} -> ${newStatus}`);
            fetchAllData();
        } catch (err) {
            console.error("Error updating visa doc:", err);
            alert(err.message);
        }
    };

    // handle doc feedback change
    const handleDocFeedbackChange = (docType, value) => {
        setDocFeedback((prev) => ({ ...prev, [docType]: value }));
    };

    // ---------- Download Onboarding Doc (from finalDocs) ----------
    const handleDownloadOnboardingDoc = async (doc) => {
        // doc.path is typically "final/employeeId/filename" or a longer S3 key
        if (!doc.path) {
            alert("No path found for this document.");
            return;
        }
        try {
            const url = `http://localhost:8080/employees/${employeeId}/presign?key=${encodeURIComponent(doc.path)}`;
            const res = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(txt || `Failed to get presigned url, code: ${res.status}`);
            }
            const data = await res.json(); // { presignedUrl: "..." }
            if (data.presignedUrl) {
                window.open(data.presignedUrl, "_blank");
            } else {
                alert("presignedUrl not found in response.");
            }
        } catch (err) {
            console.error("Error downloading onboarding doc:", err);
            alert(err.message);
        }
    };

    // ---------- Download Visa Doc (via fileUrl) ----------
    const handleDownloadVisaDoc = async (doc) => {
        if (!doc.fileUrl) {
            alert("No fileUrl for this document.");
            return;
        }
        const filePath = doc.fileUrl.split(".com/")[1];
        if (!filePath) {
            alert("Invalid file URL format.");
            return;
        }
        try {
            const res = await fetch(
                `http://localhost:8080/employees/visa-status/download/${employeeId}?filePath=${encodeURIComponent(filePath)}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    },
                }
            );
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(txt || `Failed to get download url, code: ${res.status}`);
            }
            const data = await res.json(); // { downloadUrl: "..." }
            if (data.downloadUrl) {
                window.open(data.downloadUrl, "_blank");
            } else {
                alert("downloadUrl not found in response.");
            }
        } catch (err) {
            console.error("Error downloading visa doc:", err);
            alert(err.message);
        }
    };

    // ---------- Render ----------
    if (loading) {
        return <div className="p-6">Loading...</div>;
    }
    if (error) {
        return (
            <div className="p-6 text-red-600">
                <p>Error: {error}</p>
                <button
                    onClick={() => navigate("/hr/hiring")}
                    className="mt-2 px-3 py-1 bg-gray-500 text-white rounded"
                >
                    Back
                </button>
            </div>
        );
    }
    if (!application || !employee) {
        return (
            <div className="p-6 text-red-600">
                <p>No data found for employeeId: {employeeId}</p>
                <button
                    onClick={() => navigate("/hr/hiring")}
                    className="mt-2 px-3 py-1 bg-gray-500 text-white rounded"
                >
                    Back
                </button>
            </div>
        );
    }

    // Decide color for the top label based on application.status
    let appStatusColor = "bg-yellow-100 text-yellow-800"; // default for PENDING
    if (application.status === "APPROVED") {
        appStatusColor = "bg-green-100 text-green-800";
    } else if (application.status === "REJECTED") {
        appStatusColor = "bg-red-100 text-red-800";
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6">Onboarding Application Review</h1>

            {/* Top box: application status */}
            <div className={`p-4 rounded shadow ${appStatusColor} mb-6`}>
                <p className="font-semibold">
                    Application Status: {application.status}
                </p>
                {application.status !== "PENDING" ? (
                    <p className="mt-1">
                        <strong>Comment:</strong> {application.comment || "No comment provided"}
                    </p>
                ) : (
                    <div className="mt-2">
                        <label className="block text-sm font-medium">Comment (optional)</label>
                        <textarea
                            value={appComment}
                            onChange={(e) => setAppComment(e.target.value)}
                            rows={2}
                            className="border p-1 w-full mt-1 rounded"
                            placeholder="Enter comment for Approve/Reject"
                        />
                        <div className="mt-3 space-x-2">
                            <button
                                onClick={handleAppApprove}
                                className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
                            >
                                Approve
                            </button>
                            <button
                                onClick={handleAppReject}
                                className="bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
                            >
                                Reject
                            </button>
                        </div>
                    </div>
                )}
                <p className="mt-2 text-sm">
                    <strong>Application Type:</strong> {application.applicationType || "Onboarding"}
                </p>
            </div>

            {/* Employee Basic Info */}
            <div className="bg-white p-4 rounded shadow mb-6">
                <h2 className="text-lg font-semibold mb-2">Employee Basic Info</h2>
                <p>
                    <strong>Name:</strong> {employee.firstName} {employee.lastName}
                </p>
                <p>
                    <strong>Email:</strong> {employee.email}
                </p>
                <p>
                    <strong>Gender:</strong> {employee.gender}
                </p>
                <p>
                    <strong>SSN:</strong> {employee.ssn}
                </p>
            </div>

            {/* Onboarding Documents (final docs) */}
            <div className="bg-white p-4 rounded shadow mb-6">
                <h2 className="text-lg font-semibold mb-4">Onboarding Documents</h2>
                {finalDocs.length === 0 ? (
                    <p>No onboarding documents found.</p>
                ) : (
                    <ul className="space-y-2">
                        {finalDocs.map((doc) => (
                            <li key={doc.id} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                <div>
                                    <p className="font-medium">{doc.title || "Untitled Document"}</p>
                                    <p className="text-sm text-gray-500">
                                        {doc.description || "No description"}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDownloadOnboardingDoc(doc)}
                                    className="text-blue-600 underline text-sm"
                                >
                                    Download
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Visa Workflow */}
            <div className="bg-white p-4 rounded shadow">
                <h2 className="text-lg font-semibold mb-4">Visa Status Workflow</h2>
                {visaWorkflow.length === 0 ? (
                    <p>No visa documents found.</p>
                ) : (
                    <div className="space-y-4">
                        {visaWorkflow.map((doc, index) => {
                            const isPending = doc.status === "PENDING";
                            const isRejected = doc.status === "REJECTED";
                            const isApproved = doc.status === "APPROVED";

                            // Document background color
                            let docBg = "bg-gray-50";
                            if (isApproved) docBg = "bg-green-50";
                            if (isRejected) docBg = "bg-red-50";
                            if (isPending) docBg = "bg-yellow-50";

                            return (
                                <div key={index} className={`${docBg} p-3 rounded shadow-sm`}>
                                    <p className="font-medium mb-1">
                                        {doc.documentType} - {doc.status}
                                    </p>
                                    {/* Download button if fileUrl exists */}
                                    {doc.fileUrl ? (
                                        <button
                                            onClick={() => handleDownloadVisaDoc(doc)}
                                            className="text-blue-600 underline text-sm"
                                        >
                                            Download Document
                                        </button>
                                    ) : (
                                        <span className="text-sm text-gray-500 ml-2">
                      (No file uploaded)
                    </span>
                                    )}
                                    {/* Rejected feedback */}
                                    {isRejected && (
                                        <p className="text-red-700 mt-1">
                                            HR Feedback: {doc.hrFeedback || "No feedback"}
                                        </p>
                                    )}
                                    {/* If PENDING, show Approve/Reject UI */}
                                    {isPending && (
                                        <div className="mt-2">
                                            <label className="block text-sm font-medium mb-1">
                                                HR Feedback (if rejecting):
                                            </label>
                                            <textarea
                                                rows={2}
                                                className="border p-1 w-full rounded"
                                                placeholder="Enter feedback if you plan to reject"
                                                value={docFeedback[doc.documentType] || ""}
                                                onChange={(e) =>
                                                    handleDocFeedbackChange(doc.documentType, e.target.value)
                                                }
                                            />
                                            <div className="space-x-2 mt-2">
                                                <button
                                                    onClick={() => handleDocApprove(doc.documentType)}
                                                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => handleDocReject(doc.documentType)}
                                                    className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    {/* Approved label */}
                                    {isApproved && (
                                        <p className="text-green-700 mt-1 text-sm">
                                            (This document has been approved)
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="mt-6">
                <button
                    onClick={() => navigate("/hr/hiring")}
                    className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                >
                    Back
                </button>
            </div>
        </div>
    );
}

export default HRApplicationViewPage;
