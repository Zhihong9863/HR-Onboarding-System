import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext"; // Import useAuth for authentication

function HRHomePage() {
    const { user } = useAuth(); // Get user authentication details
    const [statusList, setStatusList] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const employeesPerPage = 1;

    // Ensure only HR users can access this page
    useEffect(() => {
        if (!user || user.role !== "HR") {
            setError("Unauthorized Access: You must be an HR to view this page.");
            setLoading(false);
            return;
        }

        const fetchEmployees = async () => {
            try {
                const token = localStorage.getItem("jwt");
                const response = await axios.get("http://localhost:8080/employees/eligible-visas", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStatusList(response.data);
            } catch (err) {
                console.error("Error fetching employee visa statuses:", err);
                setError("Failed to fetch employee data.");
            } finally {
                setLoading(false);
            }
        };

        fetchEmployees();
    }, [user]); // Runs when user authentication status changes

    if (loading) {
        return <div className="p-4 text-center text-lg">Loading...</div>;
    }

    if (error) {
        return <div className="p-4 text-center text-lg text-red-500">{error}</div>;
    }

    // Filter employees based on search term
    const filteredEmployees = statusList.filter((employee) =>
                                                    employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                    employee.visaType.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination Logic
    const indexOfLastEmployee = currentPage * employeesPerPage;
    const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;
    const currentEmployees = filteredEmployees.slice(indexOfFirstEmployee, indexOfLastEmployee);

    const nextPage = () => {
        if (currentPage < Math.ceil(filteredEmployees.length / employeesPerPage)) {
            setCurrentPage(currentPage + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4 text-center">HR Home Page</h1>
            <p className="text-center mb-4">Status tracking table for employee visa statuses.</p>

            {/* Search Bar */}
            <div className="mb-4 flex justify-center">
                <input
                    type="text"
                    placeholder="Search by name or visa type"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border p-2 mr-2"
                />
                <button
                    onClick={() => setSearchTerm("")}
                    className="bg-gray-300 px-3 py-2 rounded"
                >
                    Clear Search
                </button>
            </div>

            {/* Employee Status Table */}
            {currentEmployees.length === 0 ? (
                <div className="text-center">No matching employees found.</div>
            ) : (
                 <table className="border-collapse w-full max-w-3xl mx-auto">
                     <thead>
                     <tr className="bg-gray-100">
                         <th className="border p-2">Name</th>
                         <th className="border p-2">Work Authorization</th>
                         <th className="border p-2">Expiration Date</th>
                         <th className="border p-2">Days Left</th>
                     </tr>
                     </thead>
                     <tbody>
                     {currentEmployees.map((employee) => (
                         <tr key={employee.employeeId}>
                             <td className="border p-2">{employee.name}</td>
                             <td className="border p-2">{employee.visaType}</td>
                             <td className="border p-2">{employee.expirationDate}</td>
                             <td className="border p-2">{employee.daysLeft}</td>
                         </tr>
                     ))}
                     </tbody>
                 </table>
             )}

            {/* Pagination Controls */}
            <div className="mt-4 flex justify-center space-x-4">
                <button
                    onClick={prevPage}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-gray-400 text-white rounded disabled:opacity-50"
                >
                    Previous
                </button>
                <span className="px-4 py-2">
                    Page {currentPage} of {Math.ceil(filteredEmployees.length / employeesPerPage)}
                </span>
                <button
                    onClick={nextPage}
                    disabled={currentPage >= Math.ceil(filteredEmployees.length / employeesPerPage)}
                    className="px-4 py-2 bg-gray-400 text-white rounded disabled:opacity-50"
                >
                    Next
                </button>
            </div>
        </div>
    );
}

export default HRHomePage;
