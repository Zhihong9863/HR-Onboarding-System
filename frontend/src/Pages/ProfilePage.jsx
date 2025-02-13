import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Button, Card, Spinner } from "react-bootstrap";
import '../CSS/ProfilePage.css'; // Import CSS file

const ProfilePage = () => {
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1); // Page state

    useEffect(() => {
        axios.get("http://localhost:8081/employees/profile/2")
            .then(response => setEmployee(response.data))
            .catch(error => console.error("Error fetching profile", error))
            .finally(() => setLoading(false));
    }, []);

    const totalPages = 3; // Define the number of pages

    return (
        <Container className="profile-container">
            <Card className="profile-card">
                <h2 className="profile-title">Employee Profile</h2>

                {loading ? (
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                ) : employee ? (
                    <>
                        {/* Page 1 - Personal Info & Address */}
                        {currentPage === 1 && (
                            <div className="profile-section">
                                <h4>Personal Info</h4>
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

                        {/* Page 2 - Contact & Visa Status */}
                        {currentPage === 2 && (
                            <div className="profile-section">
                                <h4>Address</h4>
                                {employee.addresses && employee.addresses.length >= 6 ? (
                                    <>
                                        <p><strong>Building/Apt #:</strong> {employee.addresses[1]}</p>
                                        <p><strong>Street Name:</strong> {employee.addresses[2]}</p>
                                        <p><strong>City:</strong> {employee.addresses[3]}</p>
                                        <p><strong>State:</strong> {employee.addresses[4]}</p>
                                        <p><strong>ZIP Code:</strong> {employee.addresses[5]}</p>
                                    </>
                                ) : <p>No Address Available</p>}
                                <h4>Emergency Contact</h4>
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
                            <div className="profile-section">
                                <h4>Visa Status</h4>
                                {employee.visaStatuses && employee.visaStatuses.length >= 6 ? (
                                    <>
                                        <p><strong>Visa Type:</strong> {employee.visaStatuses[1]}</p>
                                        <p><strong>Active:</strong> {employee.visaStatuses[2] ? "Yes" : "No"}</p>
                                        <p><strong>Start Date:</strong> {employee.visaStatuses[3]}</p>
                                        <p><strong>End Date:</strong> {employee.visaStatuses[4]}</p>
                                        <p><strong>Last Modification Date:</strong> {employee.visaStatuses[5]}</p>
                                    </>
                                ) : <p>No Visa Status Available</p>}
                                <h4>Employment</h4>
                                <p><strong>Start Date:</strong> {employee.startDate}</p>
                                <p><strong>End Date:</strong> {employee.endDate || "N/A"}</p>
                                <p><strong>House ID:</strong> {employee.houseID}</p>

                                <h4>Personal Documents</h4>
                                {employee.personalDocuments && employee.personalDocuments.length >= 5 ? (
                                    <>
                                        <p><strong>Title:</strong> {employee.personalDocuments[2]}</p>
                                        <p><strong>Comment:</strong> {employee.personalDocuments[3]}</p>
                                        <p><strong>Created Date:</strong> {employee.personalDocuments[4]}</p>
                                        <p>
                                            <strong>Download:</strong>
                                            <a href={employee.personalDocuments[1]} target="_blank" rel="noopener noreferrer">
                                                Click here
                                            </a>
                                        </p>
                                    </>
                                ) : <p>No Personal Documents Available</p>}
                            </div>
                        )}

                        {/* Pagination Buttons */}
                        <div className="pagination-buttons">
                            {currentPage > 1 && (
                                <Button variant="secondary" onClick={() => setCurrentPage(currentPage - 1)}>Previous</Button>
                            )}
                            {currentPage < totalPages && (
                                <Button variant="primary" onClick={() => setCurrentPage(currentPage + 1)}>Next</Button>
                            )}
                        </div>

                        {/* Edit Profile Button */}
                        <Button variant="primary" href="/edit-profile" className="profile-button">
                            Edit Profile
                        </Button>
                    </>
                ) : (
                        <p>No Employee Data Found</p>
                    )}
            </Card>
        </Container>
    );
};

export default ProfilePage;
