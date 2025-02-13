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

    useEffect(() => {
        axios.get("http://localhost:8081/employees/profile/1")
            .then(response => {
                setEmployee(response.data);
                setUpdatedEmployee(response.data);
            })
            .catch(error => console.error("Error fetching profile", error));
    }, []);

    // Handle input change
    const handleChange = (e) => {
        setUpdatedEmployee({ ...updatedEmployee, [e.target.name]: e.target.value });
    };

    // Handle Save
    const handleSave = () => {
        axios.put(`http://localhost:8081/employees/profile/update/1`, updatedEmployee)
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
                        <Form.Group>
                            <Form.Label>First Name</Form.Label>
                            <Form.Control type="text" name="firstName" value={updatedEmployee.firstName || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Last Name</Form.Label>
                            <Form.Control type="text" name="lastName" value={updatedEmployee.lastName || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" name="email" value={updatedEmployee.email || ''} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Cell Phone</Form.Label>
                            <Form.Control type="text" name="cellPhone" value={updatedEmployee.cellPhone || ''} onChange={handleChange} />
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
