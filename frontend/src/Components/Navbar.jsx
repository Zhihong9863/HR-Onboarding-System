import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import axios from "axios";
import {
    FaUserCircle,
    FaHome,
    FaPassport,
    FaBuilding,
    FaUserTie,
    FaUsers,
    FaUserCheck,
} from "react-icons/fa";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [applicationStatus, setApplicationStatus] = useState(null);

    useEffect(() => {
        if (user && user.role ==="employee" && user.employeeId) {
            axios
                .get(`http://localhost:8080/applications/employee/${user.employeeId}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
                })
                .then((res) => setApplicationStatus(res.data.status))
                .catch((err) => {
                    if (err.response && err.response.status === 404) {
                        setApplicationStatus(null);
                    } else {
                        console.error("Error fetching application:", err);
                    }
                });
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="bg-blue-600 fixed top-0 left-0 w-full z-50 shadow-md">
            <div className="container mx-auto px-6 py-3 flex items-center">

                <div className="flex-none">
                    <Link to="/" className="text-white text-2xl font-bold">
                        HR Onboarding
                    </Link>
                </div>

                <div className="flex-1">
                    <div className="flex justify-center items-center space-x-10">
                        {user ? (
                            user.role === "HR" ? (

                                <>
                                    <NavItem to="/hr/home" icon={<FaHome />} label="Home" />
                                    <NavItem to="/hr/hiring" icon={<FaUserTie />} label="Hiring" />
                                    <NavItem to="/hr/profiles" icon={<FaUsers />} label={"Employee Profiles"} />
                                    <NavItem to="/hr/visa-status" icon={<FaPassport />} label="Visa" />
                                    <NavItem to="/hr/HR_housing" icon={<FaBuilding />} label="Housing Management " />
                                </>
                            ) : (

                                <>
                                    {(!applicationStatus || applicationStatus === "PENDING" || applicationStatus === "REJECTED" || applicationStatus === "DRAFT") ? (
                                        <NavItem to="/onboarding" icon={<FaUserCheck />} label="Onboarding" />
                                    ) : (
                                        <>
                                            <NavItem to="/home" icon={<FaHome />} label="Home" />
                                            <NavItem to="/visa-status" icon={<FaPassport />} label="Visa" />
                                            <NavItem to="/housing" icon={<FaBuilding />} label="Housing" />
                                            <NavItem to="/profile/1" icon={<FaUserCircle />} label="Profile" />
                                        </>
                                    )}
                                </>
                            )
                        ) : (

                            <>
                                <NavItem to="/login" label="Login" />
                                <NavItem to="/register" label="Register" />
                            </>
                        )}
                    </div>
                </div>

                {user && (
                    <div className="flex-none ml-4 flex items-center space-x-4">
                        <FaUserCircle className="text-white text-2xl" />
                        <span className="text-white font-medium">{user.username}</span>
                        <button
                            onClick={handleLogout}
                            className="text-white hover:text-gray-200 transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
};

const NavItem = ({ to, icon, label }) => {
    return (
        <Link
            to={to}
            className="flex flex-col items-center text-white hover:text-gray-200 transition-colors"
        >
            {icon && <div className="text-lg">{icon}</div>}
            <span className="text-sm">{label}</span>
        </Link>
    );
};

export default Navbar;
