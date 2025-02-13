import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Form, Button, Card, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import '../CSS/EditProfilePage.css'; // Import CSS file

const EditProfilePage = () => {
    const [employee, setEmployee] = useState(null);
    const [updatedEmployee, setUpdatedEmployee] = useState({});
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    const addressLabels = ["Building/apt #", "Street Name", "City", "State", "Zip"];
    const contactLabels = ["FirstName", "LastName", "CellPhone", "AlternatePhone", "Email",
                           "Relationship", "Type"];
    const visaStatusLabels = ["VisaType", "ActiveFlag", "StartDate", "EndDate", "LastModificationDate"];
    const PersonalDocumentLabels = ["Path", "Title", "Comment", "CreateDate"];

    useEffect(() => {
        axios.get("http://localhost:8081/employees/profile/2")
            .then(response => {
                setEmployee(response.data);
                setUpdatedEmployee(response.data);
            })
            .catch(error => console.error("Error fetching profile", error));
    }, []);

    // Handle input change for normal fields
    const handleChange = (e) => {
        setUpdatedEmployee({ ...updatedEmployee, [e.target.name]: e.target.value });
    };

    // Handle input change for lists (Address, Contact, Visa Status)
    const handleListChange = (index, listName, value) => {
        const updatedList = [...updatedEmployee[listName]];
        updatedList[index] = value;
        setUpdatedEmployee({ ...updatedEmployee, [listName]: updatedList });
    };

    // Handle Save
    const handleSave = () => {
        axios.put(`http://localhost:8081/employees/profile/update/2`, updatedEmployee)
            .then(() => {
                alert("Profile updated successfully!");
                navigate("/profile"); // Redirect back to Profile Page
            })
            .catch(error => console.error("Error updating profile", error));
    };

    // Handle Cancel - Show Confirmation Modal
    const handleCancel = () => {
        setShowModal(true);
    };

    // Confirm Discarding Changes
    const confirmCancel = () => {
        setShowModal(false);
        navigate("/profile"); // Redirect back without saving
    };

    return (
        <Container className="edit-profile-container">
            <Card className="edit-profile-card">
                <h2 className="edit-profile-title">Edit Profile</h2>
                {employee ? (
                    <Form>
                        <h4>Personal Info</h4>
                        <Form.Group>
                            <Form.Label>First Name</Form.Label>
                            <Form.Control type="text" name="firstName" value={updatedEmployee.firstName || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Last Name</Form.Label>
                            <Form.Control type="text" name="lastName" value={updatedEmployee.lastName || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Preferred Name</Form.Label>
                            <Form.Control type="text" name="preferredName" value={updatedEmployee.preferredName || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" name="email" value={updatedEmployee.email || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Cell Phone</Form.Label>
                            <Form.Control type="text" name="cellPhone" value={updatedEmployee.cellPhone || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Alternate Phone</Form.Label>
                            <Form.Control type="text" name="alternatePhone" value={updatedEmployee.alternatePhone || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Date of Birth</Form.Label>
                            <Form.Control type="text" name="dob" value={updatedEmployee.dob || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Gender</Form.Label>
                            <Form.Control type="text" name="gender" value={updatedEmployee.gender || ''} onChange={handleChange} />
                        </Form.Group>

                        <h4>Address</h4>

                        {updatedEmployee.addresses && updatedEmployee.addresses.slice(1).map((item, index) => (

                            <Form.Group key={index + 1}>
                                  <Form.Label>{addressLabels[index]}</Form.Label>
                                <Form.Control type="text" value={item || ''} onChange={(e) => handleListChange(index, "addresses", e.target.value)} />
                            </Form.Group>
                        ))}

                        <h4>Emergency Contact</h4>
                        {updatedEmployee.contacts && updatedEmployee.contacts.slice(1).map((item, index) => (
                            <Form.Group key={index + 1}>
                                <Form.Label>{contactLabels[index]}</Form.Label>
                                <Form.Control type="text" value={item || ''} onChange={(e) => handleListChange(index, "contacts", e.target.value)} />
                            </Form.Group>
                        ))}

                        <h4>Visa Status</h4>
                        {updatedEmployee.visaStatuses && updatedEmployee.visaStatuses.slice(1).map((item, index) => (
                            <Form.Group key={index+1}>
                                <Form.Label>{visaStatusLabels[index]}</Form.Label>
                                <Form.Control type="text" value={item || ''} onChange={(e) => handleListChange(index, "visaStatuses", e.target.value)} />
                            </Form.Group>
                        ))}

                        <h4>Personal Documents</h4>
                        {updatedEmployee.personalDocuments && updatedEmployee.personalDocuments.slice(1).map((item, index) => (
                            <Form.Group key={index + 1}>
                                <Form.Label>{PersonalDocumentLabels[index]}</Form.Label>
                                <Form.Control type="text" value={item || ''} onChange={(e) => handleListChange(index, "personalDocuments", e.target.value)} />
                            </Form.Group>
                        ))}

                        <h4>Employment</h4>
                        <Form.Group>
                            <Form.Label>Start Date</Form.Label>
                            <Form.Control type="text" name="startDate" value={updatedEmployee.startDate || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>End Date</Form.Label>
                            <Form.Control type="text" name="endDate" value={updatedEmployee.endDate || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>House ID</Form.Label>
                            <Form.Control type="text" name="houseID" value={updatedEmployee.houseId || ''} onChange={handleChange} />
                        </Form.Group>

                        <div className="button-group">
                            <Button variant="primary" onClick={handleSave}>Save</Button>
                            <Button variant="danger" onClick={handleCancel}>Cancel</Button>
                        </div>
                    </Form>
                ) : (
                     <p>Loading...</p>
                 )}
            </Card>

            {/* Confirmation Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Discard Changes?</Modal.Title>
                </Modal.Header>
                <Modal.Body>Are you sure you want to discard all changes?</Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>No</Button>
                    <Button variant="danger" onClick={confirmCancel}>Yes, Discard</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default EditProfilePage;