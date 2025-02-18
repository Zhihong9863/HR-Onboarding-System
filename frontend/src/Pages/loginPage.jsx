import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

const LoginPage = () => {
    const [formData, setFormData] = useState({ username: "", password: "" });
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.username || !formData.password) {
            setError("Both fields are required");
            return;
        }

        try {
            const response = await fetch("http://localhost:8090/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (!response.ok) {
                const errMsg = await response.text();
                throw new Error(errMsg);
            }
            const token = await response.text();

            let isHR = false;
            let employeeId = null;
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                const groups = payload["cognito:groups"] || [];
                isHR = groups.includes("HR");
                employeeId = payload.sub || payload.employeeId;
            } catch (err) {
                console.error("Failed to parse token in LoginPage", err);
            }


            if (isHR) {

                login(token);
                navigate("/hr/home");
            } else {
                if (!employeeId) {

                    login(token);
                    navigate("/home");
                    return;
                }

                try {

                    const appRes = await axios.get(
                        `http://localhost:8080/applications/employee/${employeeId}`,
                        {
                            headers: { Authorization: `Bearer ${token}` },
                        }
                    );
                    const status = appRes.data.status;
                    console.log("Application status:", status);

                    login(token);

                    if (status === "PENDING" || status === "REJECTED") {
                        navigate("/onboarding");
                    } else {
                        navigate("/home");
                    }
                } catch (err) {
                    if (err.response && err.response.status === 404) {
                        login(token);
                        navigate("/home");
                    } else {
                        console.error("Error checking application status:", err);
                        login(token);
                        navigate("/home");
                    }
                }
            }
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 bg-white rounded shadow">
                <h2 className="mb-6 text-2xl font-bold text-center">Login</h2>
                {error && <p className="mb-4 text-red-500">{error}</p>}
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block mb-1 font-medium">Username or Email</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block mb-1 font-medium">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full px-4 py-2 font-bold text-white bg-blue-500 rounded hover:bg-blue-600"
                    >
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;