import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <nav className="bg-blue-600 fixed top-0 left-0 w-full z-50 shadow">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                <Link to="/" className="text-white text-xl font-bold">
                    HR Onboarding
                </Link>
                <div className="space-x-4 flex items-center">
                    {user ? (
                        <>
                            {user.role === "HR" ? (
                                <Link to="/HRhome" className="text-white hover:underline">
                                    Home
                                </Link>
                            ) : (
                                <Link to="/home" className="text-white hover:underline">
                                    Home
                                </Link>
                            )}
                            <li><Link to="/HR_housing" style={styles.link}>HR_housing</Link></li>
                            <Link to="/housing" className="text-white hover:underline">
                                Housing
                            </Link>
                            <Link to="/onboarding" className="text-white hover:underline">
                                Onboarding
                            </Link>
                            <Link to="/profile/1" className="text-white hover:underline">
                                Profile
                            </Link>
                            <span className="text-white">Welcome, {user.username}</span>
                            <button
                                onClick={() => {
                                    logout();
                                    navigate("/login");
                                }}
                                className="text-white hover:underline"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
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
