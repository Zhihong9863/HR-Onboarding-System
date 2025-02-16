// src/Pages/HiringManagementPage.jsx
import React, { useEffect, useState } from "react";

function HiringManagementPage() {
    const [email, setEmail] = useState("");
    const [tokenMessage, setTokenMessage] = useState("");

    // Onboarding application lists
    const [pendingList, setPendingList] = useState([]);
    const [approvedList, setApprovedList] = useState([]);
    const [rejectedList, setRejectedList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate an API call to get all applications by status
        setTimeout(() => {
            const pending = [
                { id: 1, name: "Alice", email: "alice@example.com" },
                { id: 2, name: "Bob", email: "bob@example.com" },
            ];
            const approved = [
                { id: 3, name: "Charlie", email: "charlie@example.com" },
            ];
            const rejected = [
                { id: 4, name: "David", email: "david@example.com" },
            ];
            setPendingList(pending);
            setApprovedList(approved);
            setRejectedList(rejected);
            setLoading(false);
        }, 1000);
    }, []);

    const handleGenerateToken = () => {
        if (!email) return;
        // In a real app, call an API endpoint like POST /hiring/token?email=xxx
        setTokenMessage(`Registration token generated and sent to: ${email}`);
        setEmail("");
    };

    const handleApprove = (appId) => {
        // In a real app, call an API endpoint like PUT /applications/{id}/approve
        alert(`Approved application: ${appId}`);
        // Then remove it from pendingList and add it to approvedList in state
    };

    const handleReject = (appId) => {
        // In a real app, call an API endpoint like PUT /applications/{id}/reject
        const feedback = prompt("Please enter reject reason:");
        alert(`Rejected application: ${appId}, reason: ${feedback}`);
        // Update state accordingly
    };

    if (loading) {
        return <div className="p-4">Loading...</div>;
    }

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Hiring Management</h1>

            <section className="mb-6">
                <h2 className="text-xl font-semibold mb-2">Generate Registration Token</h2>
                <div className="flex items-center space-x-2">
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

            <section className="mt-6">
                <h2 className="text-xl font-semibold mb-2">Onboarding Application Review</h2>

                <div className="mb-4">
                    <h3 className="font-medium">Pending</h3>
                    <ul className="list-disc list-inside">
                        {pendingList.map((app) => (
                            <li key={app.id} className="flex items-center justify-between">
                                <span>{app.name} ({app.email})</span>
                                <div>
                                    <button
                                        onClick={() => handleApprove(app.id)}
                                        className="mr-2 bg-green-500 text-white px-2 py-1 rounded"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleReject(app.id)}
                                        className="bg-red-500 text-white px-2 py-1 rounded"
                                    >
                                        Reject
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mb-4">
                    <h3 className="font-medium">Approved</h3>
                    <ul className="list-disc list-inside">
                        {approvedList.map((app) => (
                            <li key={app.id}>
                                {app.name} ({app.email})
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mb-4">
                    <h3 className="font-medium">Rejected</h3>
                    <ul className="list-disc list-inside">
                        {rejectedList.map((app) => (
                            <li key={app.id}>
                                {app.name} ({app.email})
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </div>
    );
}

export default HiringManagementPage;