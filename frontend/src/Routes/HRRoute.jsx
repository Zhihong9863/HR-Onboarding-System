import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const HRRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    console.log("user:" + user);
    if (!user) return <Navigate to="/home" replace />;
    console.log("role:" + user.role);
    if (user.role !== "HR") return <Navigate to="/home" replace />;
    return children;
};