import {Link, Navigate} from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const WelcomePage = () => {
    const [glow, setGlow] = useState(false);
    // const { user } = useAuth();
    // if (user) {
    //     return <Navigate to="/home" replace />;
    // }
    useEffect(() => {
        const interval = setInterval(() => {
            setGlow((prev) => !prev);
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div style={{
            display: "flex", justifyContent: "center", alignItems: "center",
            height: "100vh", flexDirection: "column", textAlign: "center",
            background: "linear-gradient(to right, #e3f2fd, #bbdefb)",
            color: "#1e3a5f", fontFamily: "Arial, sans-serif"
        }}>

            <h1 style={{
                fontSize: "2.8rem", fontWeight: "bold",
                textShadow: glow ? "0px 0px 15px rgba(30, 58, 95, 0.4)" : "none",
                transition: "text-shadow 0.5s ease-in-out"
            }}>
                Welcome to HR System
            </h1>
            <p style={{ fontSize: "1.2rem", opacity: "0.7" }}>
                Please login to access the system.
            </p>

            <Link to="/login" style={{
                padding: "12px 25px", marginTop: "20px",
                background: "white", color: "#007BFF",
                borderRadius: "8px",
                fontSize: "1.2rem", fontWeight: "bold",
                textDecoration: "none",
                boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.1)",
                transition: "all 0.3s ease-in-out"
            }}
                  onMouseEnter={(e) => e.target.style.boxShadow = "0px 8px 20px rgba(0, 0, 0, 0.2)"}
                  onMouseLeave={(e) => e.target.style.boxShadow = "0px 4px 10px rgba(0, 0, 0, 0.1)"}
            >
                Login
            </Link>
        </div>
    );
};

export default WelcomePage;
