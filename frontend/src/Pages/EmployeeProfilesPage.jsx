// src/Pages/EmployeeProfilesPage.jsx
import React, { useState, useEffect } from "react";

function EmployeeProfilesPage() {
    const [data, setData] = useState(
            [
                    {
                        "id": "67b2513d6e9dd40681ad4f5d",
                        "userId": null,
                        "employeeId": "b17b1530-80c1-70ae-2c92-8949f5983208",
                        "firstName": "Xiaoming",
                        "middleName": null,
                        "lastName": "XM",
                        "preferredName": "Ming",
                        "email": "",
                        "cellPhone": "12345678",
                        "alternatePhone": "12345678",
                        "gender": "Male",
                        "ssn": null,
                        "dob": "2025-02-15",
                        "startDate": null,
                        "endDate": null,
                        "houseId": "1",
                        "driverLicense": null,
                        "driverLicenseExpiration": "2025-02-16",
                        "contacts": null,
                        "addresses": null,
                        "visaStatuses": null,
                        "personalDocuments": null,
                        "profilePictureUrl": "https://hr-onboarding-files.s3.us-east-2.amazonaws.com/final/e10b8530-4001-7064-c5fd-0342d3e8dccf/profile.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20250216T183055Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIAWX2IFI6XDUFJRNHY%2F20250216%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Expires=600&X-Amz-Signature=275646ccc7bdc3b9721847ac640b3ada72c5be7e9ae2863b86d693768354eb42"
                    },
                    {
                        "id": "67b1fc29f19a44374b4992df",
                        "userId": null,
                        "employeeId": "e10b8530-4001-7064-c5fd-0342d3e8dccf",
                        "firstName": "Zhihong",
                        "middleName": "ku",
                        "lastName": "HE",
                        "preferredName": "Albert",
                        "email": "hezhihong98@gmail.com",
                        "cellPhone": "12345678",
                        "alternatePhone": "12345678",
                        "gender": "Male",
                        "ssn": "XXX-XX-6789",
                        "dob": "2025-02-15",
                        "startDate": "2025-06-04",
                        "endDate": "2026-07-08",
                        "houseId": "1",
                        "driverLicense": null,
                        "driverLicenseExpiration": "2025-02-16",
                        "contacts": [
                            "Albert",
                            "He",
                            "8722790930",
                            "hezhihong98@gmail.com",
                            "self"
                        ],
                        "addresses": [
                            "312",
                            "112",
                            "Chicago",
                            "IL",
                            "60614"
                        ],
                        "visaStatuses": [
                            "F1",
                            "true",
                            "2025-02-16",
                            "2026-01-16",
                            "2025-02-16T13:53"
                        ],
                        "personalDocuments": null,
                        "profilePictureUrl": "https://hr-onboarding-files.s3.us-east-2.amazonaws.com/final/e10b8530-4001-7064-c5fd-0342d3e8dccf/profile.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20250216T204338Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIAWX2IFI6XDUFJRNHY%2F20250216%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Expires=600&X-Amz-Signature=2d3ed5b3571180ee1a5dd85ea961936efb970495229f8eb6a357b90432f27958"
                    },
                    {
                        "id": "67b2624975ed4843bf7f0f60",
                        "userId": null,
                        "employeeId": "f1abe5a0-7071-70f1-da56-8043641cdaea",
                        "firstName": "123",
                        "middleName": "23",
                        "lastName": "456",
                        "preferredName": "3",
                        "email": "hezhihong98@gmail.com",
                        "cellPhone": "8722790930",
                        "alternatePhone": "8722790930",
                        "gender": "Male",
                        "ssn": "XXX-XX-7890",
                        "dob": "2025-02-15",
                        "startDate": null,
                        "endDate": null,
                        "houseId": "1",
                        "driverLicense": null,
                        "driverLicenseExpiration": "2025-02-16",
                        "contacts": [
                            "Albert",
                            "He",
                            "8722790930",
                            "hezhihong98@gmail.com",
                            "11"
                        ],
                        "addresses": [
                            "123",
                            "1 E JACKSON BLVD",
                            "CHICAGO",
                            "IL",
                            "60604"
                        ],
                        "visaStatuses": [
                            "F1",
                            "true",
                            "2025-02-16",
                            "2025-02-10",
                            "2025-02-16T16:58"
                        ],
                        "personalDocuments": null,
                        "profilePictureUrl": "https://hr-onboarding-files.s3.us-east-2.amazonaws.com/final/f1abe5a0-7071-70f1-da56-8043641cdaea/profile.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20250216T225112Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIAWX2IFI6XDUFJRNHY%2F20250216%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Expires=600&X-Amz-Signature=10d0a4a583939ecad72fd3b81e24822e0c434497882a1c4f6691c50288cb7b2d"
                    }
                ]
        );
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 10;
    useEffect(() => {
        setLoading(true);
        const token = localStorage.getItem("jwt");
        fetch(`http://localhost:8080/employees/all?sort=lastName,desc`, {
            headers: { Authorization: `Bearer ${token}` }
        })

            .then(response => response.json())
            .then(data => {
                setData(data || []);
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching data:", error);
                setLoading(false);
            });
    }, []);

    const filteredData = data.filter((emp) =>
        emp.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const paginatedData = filteredData.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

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

            {paginatedData.length === 0 ? (
                <div>No matching employees found.</div>
            ) : (
                <>
                    <table className="border-collapse w-full">
                        <thead>
                        <tr className="bg-gray-100">
                            <th className="border p-2 w-1/5">Name</th>
                            <th className="border p-2 w-1/5">SSN</th>
                            <th className="border p-2 w-1/5">Work Authorization Title</th>
                            <th className="border p-2 w-1/5">Phone Number</th>
                            <th className="border p-2 w-1/5">Email</th>
                        </tr>
                        </thead>
                        <tbody>
                        {paginatedData.map((emp) => (
                            <tr key={emp.id} className="text-center">
                                <td className="border p-2 w-2">
                                    <a href={`/employee/${emp.employeeId}`} target="_blank" rel="noopener noreferrer">
                                        {emp.lastName} {emp.firstName}
                                    </a>
                                </td>
                                <td className="border p-2">{emp?.ssn || "N/A"}</td>
                                <td className="border p-2">{emp.visaStatuses?.[0] || "N/A"}</td>
                                <td className="border p-2">{emp.cellPhone}</td>
                                <td className="border p-2">{emp.email || "N/A"}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    <div className="mt-4 flex justify-between">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 0))}
                            disabled={currentPage === 0}
                            className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50">
                            Previous
                        </button>
                        <span>Page {currentPage + 1} of {Math.ceil(filteredData.length / pageSize)}</span>
                        <button
                            onClick={() => setCurrentPage(prev => (prev + 1 < Math.ceil(filteredData.length / pageSize) ? prev + 1 : prev))}
                            disabled={(currentPage + 1) * pageSize >= filteredData.length}
                            className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50">
                            Next
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default EmployeeProfilesPage;