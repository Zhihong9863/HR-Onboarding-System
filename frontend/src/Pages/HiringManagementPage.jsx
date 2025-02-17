import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

function HiringManagementPage() {
    const { user } = useAuth();

    // Token generation feedback
    const [tokenMessage, setTokenMessage] = useState("");

    // Separate lists for Pending / Approved / Rejected
    const [pendingList, setPendingList] = useState([]);
    const [approvedList, setApprovedList] = useState([]);
    const [rejectedList, setRejectedList] = useState([]);
    const [loading, setLoading] = useState(true);

    // Data for displaying applicant details locally
    const [selectedApplicant, setSelectedApplicant] = useState(null);
    const [showApplicantDetails, setShowApplicantDetails] = useState(false);

    // Fetch all applications on mount
    useEffect(() => {
        fetch("http://localhost:8082/applications")
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Failed to load applications: ${res.status}`);
                }
                return res.json();
            })
            .then((data) => {
                const pending = data.filter((app) => app.status === "PENDING");
                const approved = data.filter((app) => app.status === "APPROVED");
                const rejected = data.filter((app) => app.status === "REJECTED");

                setPendingList(pending);
                setApprovedList(approved);
                setRejectedList(rejected);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading applications:", err);
                setLoading(false);
            });
    }, []);

    // Approve action
    const handleApprove = async (appId, employeeId) => {
        try {
            const comment = prompt(
                "Please enter your comment (optional):",
                "Your application is approved."
            );

            const body = {
                status: "APPROVED",
                comment: comment || "Approved by HR",
            };

            const response = await fetch(
                `http://localhost:8082/applications/employee/hr/${employeeId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(body),
                }
            );

            if (!response.ok) {
                const errMsg = await response.text();
                throw new Error(errMsg || `Failed to approve, status code: ${response.status}`);
            }

            alert(`Approved application: ${appId}`);
            refreshData(); // Reload the updated list
        } catch (error) {
            console.error("Error approving application:", error);
            alert(error.message);
        }
    };

    // Reject action
    const handleReject = async (appId, employeeId) => {
        const reason = prompt("Please enter the reject reason:", "Missing required documents.");
        if (!reason) {
            alert("Operation cancelled.");
            return;
        }

        try {
            const body = {
                status: "REJECTED",
                comment: reason,
            };

            const response = await fetch(
                `http://localhost:8082/applications/employee/hr/${employeeId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(body),
                }
            );

            if (!response.ok) {
                const errMsg = await response.text();
                throw new Error(errMsg || `Failed to reject, status code: ${response.status}`);
            }

            alert(`Rejected application: ${appId}, reason: ${reason}`);
            refreshData();
        } catch (error) {
            console.error("Error rejecting application:", error);
            alert(error.message);
        }
    };

    // Refresh the application list
    const refreshData = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8082/applications");
            if (!res.ok) {
                throw new Error(`Failed to load: ${res.status}`);
            }
            const data = await res.json();

            const pending = data.filter((app) => app.status === "PENDING");
            const approved = data.filter((app) => app.status === "APPROVED");
            const rejected = data.filter((app) => app.status === "REJECTED");

            setPendingList(pending);
            setApprovedList(approved);
            setRejectedList(rejected);
        } catch (error) {
            console.error("Error refreshing data:", error);
        } finally {
            setLoading(false);
        }
    };

    // Retrieve an applicant's profile for viewing locally on this page
    const handleViewProfileLocal = async (employeeId) => {
        try {
            setLoading(true);
            const res = await fetch(`http://localhost:8081/employees/profile/${employeeId}`);
            if (!res.ok) {
                const msg = await res.text();
                throw new Error(msg || `Failed to load applicant profile: ${res.status}`);
            }

            const data = await res.json();
            setSelectedApplicant(data);
            setShowApplicantDetails(true);
        } catch (err) {
            console.error("Error loading applicant profile:", err);
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Generate registration token
    const [email, setEmail] = useState("");

    const handleGenerateToken = async () => {
        if (!user) {
            alert("You must be logged in to generate a token.");
            return;
        }
        if (!email) {
            alert("Please enter the new hire's email.");
            return;
        }

        try {
            const userName = user.username;
            const formData = new FormData();
            formData.append("userName", userName);
            formData.append("email", email);

            const response = await fetch("http://localhost:8090/auth/token/generate", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const errMsg = await response.text();
                throw new Error(errMsg || "Failed to generate token");
            }

            const data = await response.json();
            setTokenMessage(`Token generated for ${data.email}: ${data.token}`);
            setEmail("");
        } catch (error) {
            console.error("Error generating token:", error);
            setTokenMessage(`Error: ${error.message}`);
        }
    };

    if (loading) {
        return <div className="p-4">Loading...</div>;
    }

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Hiring Management</h1>

            {/* Generate Registration Token */}
            <section className="mb-6">
                <h2 className="text-xl font-semibold mb-2">Generate Registration Token</h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                    <input
                        type="email"
                        placeholder="Enter new hire's email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="border p-1"
                    />
                    <button onClick={handleGenerateToken} className="bg-blue-500 text-white px-3 py-1 rounded">
                        Generate Token
                    </button>
                </div>
                {tokenMessage && <p className="mt-2 text-green-600">{tokenMessage}</p>}
            </section>

            <hr />

            {/* Onboarding Application Review */}
            <section className="mt-6">
                <h2 className="text-xl font-semibold mb-2">Onboarding Application Review</h2>

                {/* Pending Applications */}
                <div className="mb-4">
                    <h3 className="font-medium">Pending</h3>
                    <ul className="list-disc list-inside">
                        {pendingList.map((app) => (
                            <li key={app.id} className="flex items-center justify-between">
                <span>
                  {app.employeeId} ({app.id}) - {app.status}
                </span>
                                <div>
                                    <button
                                        onClick={() => handleApprove(app.id, app.employeeId)}
                                        className="mr-2 bg-green-500 text-white px-2 py-1 rounded"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleReject(app.id, app.employeeId)}
                                        className="mr-2 bg-red-500 text-white px-2 py-1 rounded"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => handleViewProfileLocal(app.employeeId)}
                                        className="bg-blue-500 text-white px-2 py-1 rounded"
                                    >
                                        View Profile
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <hr />

                {/* Approved Applications */}
                <div className="mb-4">
                    <h3 className="font-medium">Approved</h3>
                    <ul className="list-disc list-inside">
                        {approvedList.map((app) => (
                            <li key={app.id} className="flex items-center justify-between">
                <span>
                  {app.employeeId} ({app.id}) - {app.status}
                </span>
                                <div>
                                    <button
                                        onClick={() => handleViewProfileLocal(app.employeeId)}
                                        className="bg-blue-500 text-white px-2 py-1 rounded"
                                    >
                                        View Profile
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <hr />

                {/* Rejected Applications */}
                <div className="mb-4">
                    <h3 className="font-medium">Rejected</h3>
                    <ul className="list-disc list-inside">
                        {rejectedList.map((app) => (
                            <li key={app.id} className="flex items-center justify-between">
                <span>
                  {app.employeeId} ({app.id}) - {app.status}
                </span>
                                <div>
                                    <button
                                        onClick={() => handleViewProfileLocal(app.employeeId)}
                                        className="bg-blue-500 text-white px-2 py-1 rounded"
                                    >
                                        View Profile
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Applicant Profile (Read-Only) below, if showApplicantDetails is true */}
            {showApplicantDetails && selectedApplicant && (
                <div className="mt-8 p-4 border border-gray-300">
                    <h2 className="text-lg font-bold mb-2">Applicant Profile (Read-Only)</h2>
                    <p>
                        <strong>First Name:</strong> {selectedApplicant.firstName}
                    </p>
                    <p>
                        <strong>Last Name:</strong> {selectedApplicant.lastName}
                    </p>
                    <p>
                        <strong>Email:</strong> {selectedApplicant.email}
                    </p>
                    <p>
                        <strong>Gender:</strong> {selectedApplicant.gender}
                    </p>

                    {selectedApplicant.visaDocuments && selectedApplicant.visaDocuments.length > 0 && (
                        <div style={{ marginTop: 8 }}>
                            <h4>Visa Documents:</h4>
                            {selectedApplicant.visaDocuments.map((doc, idx) => (
                                <div key={idx} style={{ border: "1px solid #ccc", padding: 8, marginBottom: 8 }}>
                                    <p>Type: {doc.documentType}</p>
                                    <p>Status: {doc.status}</p>
                                    <p>Upload Date: {doc.uploadDate}</p>
                                    {doc.fileUrl && (
                                        <a href={doc.fileUrl} target="_blank" rel="noreferrer">
                                            Open Document
                                        </a>
                                    )}
                                    {doc.hrFeedback && <p>HR Feedback: {doc.hrFeedback}</p>}
                                </div>
                            ))}
                        </div>
                    )}

                    <button
                        onClick={() => {
                            setShowApplicantDetails(false);
                            setSelectedApplicant(null);
                        }}
                        className="mt-4 bg-gray-400 text-white px-3 py-1 rounded"
                    >
                        Close
                    </button>
                </div>
            )}
        </div>
    );
}

export default HiringManagementPage;