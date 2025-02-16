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
                    <Link to="/" className="text-white hover:underline">Home</Link>
                    <Link to="/housing" className="text-white hover:underline">Housing</Link>
                    <Link to={`/profile/${user?.employeeId}`} className="text-white hover:underline">Profile</Link>
                    <Link to="/visa-status" className="text-white hover:underline">Visa Status</Link>

                    {user ? (
                        <>
                            <span className="text-white">Welcome, {user.username}</span>
                            <button onClick={() => { logout(); navigate("/login"); }} className="text-white hover:underline">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-white hover:underline">Login</Link>
                            <Link to="/register" className="text-white hover:underline">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;