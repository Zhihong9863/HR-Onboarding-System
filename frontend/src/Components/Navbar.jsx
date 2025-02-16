import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="bg-blue-600 fixed top-0 left-0 w-full z-50 shadow">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                {/* Logo / Title */}
                <Link to="/" className="text-white text-xl font-bold">
                    HR Onboarding
                </Link>
                <div className="space-x-4 flex items-center">
                    {/* If user is logged in */}
                    {user ? (
                        <>
                            {user.role === "HR" ? (
                                <>
                                    {/* HR Routes */}
                                    <Link to="/hr/home" className="text-white hover:underline">
                                        Home
                                    </Link>
                                    <Link to="/hr/hiring" className="text-white hover:underline">
                                        Hiring Management
                                    </Link>
                                    <Link to="/hr/profiles" className="text-white hover:underline">
                                        Employee Profiles
                                    </Link>
                                    <Link to="/hr/housing" className="text-white hover:underline">
                                        Housing
                                    </Link>

                                    <Link to="hr/HR_housing" >HR_housing</Link>
                                </>
                            ) : (
                                <>
                                    {/* Non-HR (Employee) Routes */}
                                    <Link to="/home" className="text-white hover:underline">
                                        Home
                                    </Link>
                                    <Link to="/onboarding" className="text-white hover:underline">
                                        Onboarding
                                    </Link>
                                    <Link to="/housing" className="text-white hover:underline">
                                        Housing
                                    </Link>
                                    <Link to="/profile/1" className="text-white hover:underline">
                                        Profile
                                    </Link>
                                </>
                            )}

                            {/* Common logout or user info */}
                            <span className="text-white">Welcome, {user.username}</span>
                            <button
                                onClick={handleLogout}
                                className="text-white hover:underline"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            {/* If no user is logged in */}
                            <Link to="/login" className="text-white hover:underline">
                                Login
                            </Link>
                            <Link to="/register" className="text-white hover:underline">
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
