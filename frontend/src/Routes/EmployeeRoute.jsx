import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate, useLocation } from "react-router-dom";
import axios from "axios";

export const EmployeeRoute = ({ children }) => {
    const { user, login } = useAuth();
    const location = useLocation();
    const [loading, setLoading] = useState(true);
    const [currentStatus, setCurrentStatus] = useState(null);

    useEffect(() => {
        const fetchStatus = async () => {
            if (user && user.employeeId) {
                try {
                    const res = await axios.get(
                        `http://localhost:8080/applications/employee/${user.employeeId}`,
                        { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
                    );
                    setCurrentStatus(res.data.status);

                    // login(localStorage.getItem("jwt"), res.data.status);
                } catch (err) {
                    console.error("Error fetching application status in EmployeeRoute:", err);
                    setCurrentStatus(null);
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };

        fetchStatus();
    }, [user]);

    if (loading) return <div>Loading...</div>;


    if (!user || user.role !== "employee") return <Navigate to="/hr/home" replace />;

    // if (user && location.pathname === "/") {
    //     return <Navigate to="/home" replace />;
    // }

    if (currentStatus !== "APPROVED" && !location.pathname.startsWith("/onboarding")) {
        return <Navigate to="/onboarding" replace />;
    }

    return children;
};