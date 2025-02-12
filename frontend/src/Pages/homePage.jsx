// src/pages/Home.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Card, Spinner, Row, Col } from "react-bootstrap";

const HomePage = () => {
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                // Set employee with ID 1 as default
                const response = await axios.get("http://localhost:8081/employees/1");
                setEmployee(response.data);
            } catch (error) {
                console.error("Error fetching profile", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="loading-container">
                <Spinner animation="border" variant="primary" />
                <p>Loading employee data...</p>
            </div>
        );
    }

    return (
        <div className="homepage-bg">
            <Container className="d-flex justify-content-center align-items-center vh-100">
                <Row>
                    <Col>
                        {employee ? (
                            <Card className="text-center shadow-lg custom-card">
                                <Card.Body>
                                    <h2 className="mb-4">Welcome, {employee.preferredName}!</h2>
                                    <p className="info-text"><strong>First Name:</strong> {employee.firstName}</p>
                                    <p className="info-text"><strong>Last Name:</strong> {employee.lastName}</p>
                                    <p className="info-text"><strong>Cell Phone:</strong> {employee.cellPhone}</p>
                                </Card.Body>
                            </Card>
                        ) : (
                             <h2 className="text-center text-danger">No Employee Data Found</h2>
                         )}
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default HomePage;
