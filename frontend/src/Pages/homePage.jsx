// src/pages/Home.js

import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Card, Spinner } from "react-bootstrap";

const HomePage = () => {
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get("/api/employee/profile");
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
        return <Spinner animation="border" role="status"><span className="visually-hidden">Loading...</span></Spinner>;
    }

    return (
        <Container className="mt-5">
            {employee ? (
                <Card className="p-4 text-center">
                    <h2>Welcome, {employee.preferredName}</h2>
                    <p><strong>First Name:</strong> {employee.firstName}</p>
                    <p><strong>Last Name:</strong> {employee.lastName}</p>
                    <p><strong>Cell Phone:</strong> {employee.cellPhone}</p>
                </Card>
            ) : (
                 <h2>No Employee Data Found</h2>
             )}
        </Container>
    );
};

export default HomePage;
