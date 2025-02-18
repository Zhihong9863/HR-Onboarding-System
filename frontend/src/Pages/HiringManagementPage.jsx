import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

function HiringManagementPage() {
    const { user } = useAuth();

    const [tokenMessage, setTokenMessage] = useState("");

    const [pendingList, setPendingList] = useState([]);
    const [approvedList, setApprovedList] = useState([]);
    const [rejectedList, setRejectedList] = useState([]);
    const [loading, setLoading] = useState(true);

    // For generating a registration token
    const [email, setEmail] = useState("");

    // Fetch all applications on mount
    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("jwt");
            const res = await fetch("http://localhost:8080/applications", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) {
                throw new Error(`Failed to load applications: ${res.status}`);
            }
            const data = await res.json();
            const pending = data.filter((app) => app.status === "PENDING");
            const approved = data.filter((app) => app.status === "APPROVED");
            const rejected = data.filter((app) => app.status === "REJECTED");

            setPendingList(pending);
            setApprovedList(approved);
            setRejectedList(rejected);
        } catch (err) {
            console.error("Error loading applications:", err);
        } finally {
            setLoading(false);
        }
    };


    // Approve action
    const handleApprove = async (appId, employeeId) => {
        try {
            const comment = prompt("Please enter your comment (optional):", "Your application is approved.");
            const body = {
                status: "APPROVED",
                comment: comment || "Approved by HR",
            };
            const token = localStorage.getItem("jwt");
            const response = await fetch(
                `http://localhost:8080/applications/employee/hr/${employeeId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(body),
                }
            );
            if (!response.ok) {
                const errMsg = await response.text();
                throw new Error(errMsg || `Failed to approve, code: ${response.status}`);
            }
            alert(`Approved application: ${appId}`);
            fetchApplications(); // Reload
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
            const token = localStorage.getItem("jwt");
            const response = await fetch(
                `http://localhost:8080/applications/employee/hr/${employeeId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(body),
                }
            );
            if (!response.ok) {
                const errMsg = await response.text();
                throw new Error(errMsg || `Failed to reject, code: ${response.status}`);
            }
            alert(`Rejected application: ${appId}, reason: ${reason}`);
            fetchApplications();
        } catch (error) {
            console.error("Error rejecting application:", error);
            alert(error.message);
        }
    };


    // "View Application" => open new tab
    const handleViewApplication = (employeeId) => {
        // Open a new tab for the route /hr/application-view/:employeeId
        window.open(`/hr/application-view/${employeeId}`, "_blank");
    };

    // Generate registration token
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
                    <button
                        onClick={handleGenerateToken}
                        className="bg-blue-500 text-white px-3 py-1 rounded"
                    >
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
                    <h3 className="font-medium mb-2 text-lg">Pending Applications</h3>
                    {pendingList.length === 0 ? (
                        <p className="text-gray-500">No pending applications.</p>
                    ) : (
                        <ul className="space-y-2">
                            {pendingList.map((app) => (
                                <li
                                    key={app.id}
                                    className="flex items-center justify-between bg-gray-50 p-2 rounded"
                                >
                                    <div>
                                        <p className="font-semibold">
                                            EmployeeID: {app.employeeId}, AppID: {app.id}
                                        </p>
                                        <p>Status: {app.status}</p>
                                    </div>
                                    <div className="space-x-2">
                                        {/*<button*/}
                                        {/*    onClick={() => handleApprove(app.id, app.employeeId)}*/}
                                        {/*    className="bg-green-500 text-white px-2 py-1 rounded"*/}
                                        {/*>*/}
                                        {/*    Approve*/}
                                        {/*</button>*/}
                                        {/*<button*/}
                                        {/*    onClick={() => handleReject(app.id, app.employeeId)}*/}
                                        {/*    className="bg-red-500 text-white px-2 py-1 rounded"*/}
                                        {/*>*/}
                                        {/*    Reject*/}
                                        {/*</button>*/}
                                        <button
                                            onClick={() => handleViewApplication(app.employeeId)}
                                            className="bg-blue-500 text-white px-2 py-1 rounded"
                                        >
                                            View Application
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <hr />

                {/* Approved Applications */}
                <div className="mb-4">
                    <h3 className="font-medium mb-2 text-lg">Approved Applications</h3>
                    {approvedList.length === 0 ? (
                        <p className="text-gray-500">No approved applications.</p>
                    ) : (
                        <ul className="space-y-2">
                            {approvedList.map((app) => (
                                <li
                                    key={app.id}
                                    className="flex items-center justify-between bg-gray-50 p-2 rounded"
                                >
                                    <div>
                                        <p className="font-semibold">
                                            EmployeeID: {app.employeeId}, AppID: {app.id}
                                        </p>
                                        <p>Status: {app.status}</p>
                                    </div>
                                    <div>
                                        <button
                                            onClick={() => handleViewApplication(app.employeeId)}
                                            className="bg-blue-500 text-white px-2 py-1 rounded"
                                        >
                                            View Application
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <hr />

                {/* Rejected Applications */}
                <div className="mb-4">
                    <h3 className="font-medium mb-2 text-lg">Rejected Applications</h3>
                    {rejectedList.length === 0 ? (
                        <p className="text-gray-500">No rejected applications.</p>
                    ) : (
                        <ul className="space-y-2">
                            {rejectedList.map((app) => (
                                <li
                                    key={app.id}
                                    className="flex items-center justify-between bg-gray-50 p-2 rounded"
                                >
                                    <div>
                                        <p className="font-semibold">
                                            EmployeeID: {app.employeeId}, AppID: {app.id}
                                        </p>
                                        <p>Status: {app.status}</p>
                                    </div>
                                    <div>
                                        <button
                                            onClick={() => handleViewApplication(app.employeeId)}
                                            className="bg-blue-500 text-white px-2 py-1 rounded"
                                        >
                                            View Application
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
        </div>
    );
}

export default HiringManagementPage;
