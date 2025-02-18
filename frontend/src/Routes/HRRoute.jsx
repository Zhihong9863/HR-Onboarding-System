import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

export const HRRoute = ({ children }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== "HR") return <Navigate to="/home" replace />;
    return children;
};