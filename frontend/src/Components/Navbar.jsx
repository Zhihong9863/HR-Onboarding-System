// src/components/Navbar.jsx
import { Link } from "react-router-dom";

const Navbar = () => {
    return (

        <nav className="bg-blue-600 fixed top-0 left-0 w-full z-50 shadow">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                <Link to="/" className="text-white text-xl font-bold">
                    HR Onboarding
                </Link>
                <div className="space-x-4">
                    <Link to="/" className="text-white hover:underline">Home</Link>
                    <Link to="/housing" className="text-white hover:underline">Housing</Link>
                    <Link to="/profile/1" className="text-white hover:underline">Profile</Link>
                    <Link to="/onboarding" className="text-white hover:underline">Onboarding</Link>
                    <Link to="/login" className="text-white hover:underline">Login</Link>
                    <Link to="/register" className="text-white hover:underline">Register</Link>

                </div>
            </div>
        </nav>
            );
            };

            export default Navbar;
