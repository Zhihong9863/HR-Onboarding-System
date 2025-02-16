import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // Import useAuth

const ProfilePage = () => {
    const { user } = useAuth(); // Get logged-in user
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.employeeId) { // Ensure employeeId is available
            axios.get(`http://localhost:8081/employees/profile/${user.employeeId}`)
                .then(response => setEmployee(response.data))
                .catch(error => console.error("Error fetching profile", error))
                .finally(() => setLoading(false));
        }
    }, [user?.employeeId]); //Runs when employeeId changes

    const totalPages = 3; // Define the total number of pages

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-2xl p-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-center mb-4">Employee Profile</h2>

                {loading ? (
                    <div className="flex justify-center">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-300 h-10 w-10 animate-spin"></div>
                    </div>
                ) : employee ? (
                    <>
                        {/* Page 1 - Personal Info */}
                        {currentPage === 1 && (
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold">Personal Info</h3>
                                <p><strong>First Name:</strong> {employee.firstName}</p>
                                <p><strong>Last Name:</strong> {employee.lastName}</p>
                                <p><strong>Preferred Name:</strong> {employee.preferredName}</p>
                                <p><strong>SSN:</strong> {employee.ssn}</p>
                                <p><strong>Email:</strong> {employee.email}</p>
                                <p><strong>Cell Phone:</strong> {employee.cellPhone}</p>
                                <p><strong>Alternate Phone:</strong> {employee.alternatePhone}</p>
                                <p><strong>Date of Birth:</strong> {employee.dob}</p>
                                <p><strong>Gender:</strong> {employee.gender}</p>
                                <p><strong>Driver License:</strong> {employee.driverLicense ? "Yes" : "No"}</p>
                                <p><strong>Driver License Expiration:</strong> {employee.driverLicenseExpiration}</p>
                            </div>
                        )}

                        {/* Page 2 - Address & Emergency Contact */}
                        {currentPage === 2 && (
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold">Address</h3>
                                {employee.addresses && employee.addresses.length >= 6 ? (
                                    <>
                                        <p><strong>Building/Apt #:</strong> {employee.addresses[1]}</p>
                                        <p><strong>Street Name:</strong> {employee.addresses[2]}</p>
                                        <p><strong>City:</strong> {employee.addresses[3]}</p>
                                        <p><strong>State:</strong> {employee.addresses[4]}</p>
                                        <p><strong>ZIP Code:</strong> {employee.addresses[5]}</p>
                                    </>
                                ) : <p>No Address Available</p>}

                                <h3 className="text-lg font-semibold">Emergency Contact</h3>
                                {employee.contacts && employee.contacts.length >= 8 ? (
                                    <>
                                        <p><strong>First Name:</strong> {employee.contacts[1]}</p>
                                        <p><strong>Last Name:</strong> {employee.contacts[2]}</p>
                                        <p><strong>Cell Phone:</strong> {employee.contacts[3]}</p>
                                        <p><strong>Alternate Phone:</strong> {employee.contacts[4]}</p>
                                        <p><strong>Email:</strong> {employee.contacts[5]}</p>
                                        <p><strong>Relationship:</strong> {employee.contacts[6]}</p>
                                        <p><strong>Type:</strong> {employee.contacts[7]}</p>
                                    </>
                                ) : <p>No Emergency Contact Available</p>}
                            </div>
                        )}

                        {/* Page 3 - Employment & Documents */}
                        {currentPage === 3 && (
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold">Visa Status</h3>
                                {employee.visaStatuses && employee.visaStatuses.length >= 6 ? (
                                    <>
                                        <p><strong>Visa Type:</strong> {employee.visaStatuses[1]}</p>
                                        <p><strong>Active:</strong> {employee.visaStatuses[2] ? "Yes" : "No"}</p>
                                        <p><strong>Start Date:</strong> {employee.visaStatuses[3]}</p>
                                        <p><strong>End Date:</strong> {employee.visaStatuses[4]}</p>
                                        <p><strong>Last Modification Date:</strong> {employee.visaStatuses[5]}</p>
                                    </>
                                ) : <p>No Visa Status Available</p>}

                                <h3 className="text-lg font-semibold">Employment</h3>
                                <p><strong>Start Date:</strong> {employee.startDate}</p>
                                <p><strong>End Date:</strong> {employee.endDate || "N/A"}</p>
                                <p><strong>House ID:</strong> {employee.houseID}</p>

                                <h3 className="text-lg font-semibold">Personal Documents</h3>
                                {employee.personalDocuments && employee.personalDocuments.length >= 5 ? (
                                    <>
                                        <p><strong>Title:</strong> {employee.personalDocuments[2]}</p>
                                        <p><strong>Comment:</strong> {employee.personalDocuments[3]}</p>
                                        <p><strong>Created Date:</strong> {employee.personalDocuments[4]}</p>
                                        <p>
                                            <strong>Download:</strong>
                                            <a href={employee.personalDocuments[1]} target="_blank" rel="noopener noreferrer"
                                               className="text-blue-600 underline hover:text-blue-800">
                                                Click here
                                            </a>
                                        </p>
                                    </>
                                ) : <p>No Personal Documents Available</p>}
                            </div>
                        )}

                        {/* Pagination Buttons */}
                        <div className="flex justify-between mt-4">
                            {currentPage > 1 && (
                                <button
                                    className="px-4 py-2 text-white bg-gray-500 rounded hover:bg-gray-600"
                                    onClick={() => setCurrentPage(currentPage - 1)}
                                >
                                    Previous
                                </button>
                            )}
                            {currentPage < totalPages && (
                                <button
                                    className="px-4 py-2 text-white bg-blue-500 rounded hover:bg-blue-600"
                                    onClick={() => setCurrentPage(currentPage + 1)}
                                >
                                    Next
                                </button>
                            )}
                        </div>

                        {/* Edit Profile Button */}
                        <button
                            className="w-full mt-4 px-4 py-2 text-white bg-green-500 rounded hover:bg-green-600"
                            onClick={() => navigate(`/profile/${user?.employeeId}`)}
                        >
                            Edit Profile
                        </button>
                    </>
                ) : (
                        <p className="text-center">No Employee Data Found</p>
                    )}
            </div>
        </div>
    );
};

export default ProfilePage;
