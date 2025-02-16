import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

function HiringManagementPage() {
    const { user } = useAuth();
    const [email, setEmail] = useState("");
    const [tokenMessage, setTokenMessage] = useState("");

    const [pendingList, setPendingList] = useState([]);
    const [approvedList, setApprovedList] = useState([]);
    const [rejectedList, setRejectedList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const timer = setTimeout(() => {
            const pending = [
                { id: 1, name: "Alice", email: "alice@example.com" },
                { id: 2, name: "Bob", email: "bob@example.com" },
            ];
            const approved = [{ id: 3, name: "Charlie", email: "charlie@example.com" }];
            const rejected = [{ id: 4, name: "David", email: "david@example.com" }];
            setPendingList(pending);
            setApprovedList(approved);
            setRejectedList(rejected);
            setLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);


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
                body: formData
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

    const handleApprove = (appId) => {
        alert(`Approved application: ${appId}`);
    };

    const handleReject = (appId) => {
        const reason = prompt("Please enter reject reason:");
        alert(`Rejected application: ${appId}, reason: ${reason}`);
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

                <div className="mb-4">
                    <h3 className="font-medium">Pending</h3>
                    <ul className="list-disc list-inside">
                        {pendingList.map((app) => (
                            <li key={app.id} className="flex items-center justify-between">
                <span>
                  {app.name} ({app.email})
                </span>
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