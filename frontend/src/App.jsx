// src/App.js

import React from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import NavigationBar from "./components/Navbar";
import Home from "./pages/homePage";
import LoginPage from "./Pages/loginPage";

const App = () => {
    return (
        <Router>
            <NavigationBar />
            <Routes>
                <Route path="/home" element={<Home />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="*" element={<Navigate to="/home" />} />
            </Routes>
        </Router>
    );
};

export default App;
