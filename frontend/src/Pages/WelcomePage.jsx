import { Link } from "react-router-dom";

const WelcomePage = () => {
    return (
        <div style={{
            display: "flex", justifyContent: "center", alignItems: "center",
            height: "100vh", flexDirection: "column", textAlign: "center"
        }}>
            <h1>Welcome to HR System</h1>
            <p>Please login to access the system.</p>
            <Link to="/login" style={{
                padding: "10px 20px", backgroundColor: "#007BFF", color: "white",
                textDecoration: "none", borderRadius: "5px", marginTop: "20px"
            }}>
                Login
            </Link>
        </div>
    );
};

export default WelcomePage;