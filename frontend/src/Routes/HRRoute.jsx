import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const HRRoute = ({ children }) => {
    const { user } = useAuth();
    let currentUser = user;

    // If user is null, try to retrieve JWT from localStorage and parse it.
    if (!currentUser) {
        const token = localStorage.getItem("jwt");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                const groups = payload["cognito:groups"] || [];
                const isHR = groups.includes("HR");
                // Build a minimal user object from token payload
                currentUser = {
                    username: payload["cognito:username"],
                    role: isHR ? "HR" : "employee",
                    employeeId: payload.sub,
                    email: payload.email,
                };
            } catch (error) {
                console.error("Failed to parse token in HRRoute:", error);
                currentUser = null;
            }
        }
    }

    // If there's no valid user or role is not HR, redirect to HR home (or login)
    if (!currentUser || currentUser.role !== "HR") {
        return <Navigate to="/hr/home" replace />;
    }

    return children;
};