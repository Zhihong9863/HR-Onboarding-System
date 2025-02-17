// src/Pages/EmployeeProfilesPage.jsx
import React, { useState, useEffect } from "react";

function EmployeeProfilesPage() {
    const [employees, setEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate fetching employee data
        setTimeout(() => {
            const fakeData = [
                { id: 1, name: "Alice", email: "alice@example.com", visa: "F1/OPT" },
                { id: 2, name: "Bob", email: "bob@example.com", visa: "H1-B" },
                { id: 3, name: "Charlie", email: "charlie@example.com", visa: "F1/OPT STEM" },
            ];
            setEmployees(fakeData);
            setLoading(false);
        }, 1000);
    }, []);

    const filteredEmployees = employees.filter((emp) =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <div className="p-4">Loading...</div>;
    }

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Employee Profiles</h1>
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Search by name or email"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border p-1 mr-2"
                />
                <button onClick={() => setSearchTerm("")} className="bg-gray-300 px-2 py-1 rounded">
                    Clear Search
                </button>
            </div>

            {filteredEmployees.length === 0 ? (
                <div>No matching employees found.</div>
            ) : (
                <table className="border-collapse w-full max-w-md">
                    <thead>
                    <tr className="bg-gray-100">
                        <th className="border p-2">Name</th>
                        <th className="border p-2">Email</th>
                        <th className="border p-2">Visa Type</th>
                    </tr>
                    </thead>
                    <tbody>
                    {filteredEmployees.map((emp) => (
                        <tr key={emp.id}>
                            <td className="border p-2">{emp.name}</td>
                            <td className="border p-2">{emp.email}</td>
                            <td className="border p-2">{emp.visa}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default EmployeeProfilesPage;