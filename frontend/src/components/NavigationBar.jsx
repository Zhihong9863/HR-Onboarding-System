import React from "react";
import { Link } from "react-router-dom";
import { Navbar, Nav, Button, Container } from "react-bootstrap";
import "../CSS/NavigationBar.css"; // Import the CSS file

const NavigationBar = () => {
    return (
        <Navbar expand="lg" className="custom-navbar" fixed="top">
            <Container>
                {/* Brand / Logo */}
                <Navbar.Brand as={Link} to="/home" className="fw-bold text-white brand-logo">
                    HR Portal
                </Navbar.Brand>

                {/* Mobile Toggle Button */}
                <Navbar.Toggle aria-controls="navbar-nav" className="border-0" />

                <Navbar.Collapse id="navbar-nav">
                    <Nav className="ms-auto">
                        <Nav.Link as={Link} to="/profile" className="nav-item">Profile</Nav.Link>
                        <Nav.Link as={Link} to="/visa-status" className="nav-item">Visa Status</Nav.Link>
                        <Nav.Link as={Link} to="/housing" className="nav-item">Housing</Nav.Link>

                        {/* Logout Button */}
                        <Button variant="outline-light" className="logout-btn" onClick={() => window.location.href = "/login"}>
                            Logout
                        </Button>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default NavigationBar;
