import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAuth, AuthProvider } from "./context/AuthContext";
import HomePage from "./pages/HomePage";
import LoginPage from "./Pages/LoginPage";
import RegistrationPage from "./Pages/RegistrationPage";
import Housing from "./Pages/Housing";
import ProfilePage from "./Pages/ProfilePage.jsx";
import EditProfilePage from "./Pages/EditProfilePage.jsx";
import HomePageHR from "./Pages/HomePage-HR";
import WelcomePage from"./Pages/WelcomePage";

function ProtectedRoute({ element }) {
    const { user } = useAuth();
    return user ? element : <Navigate to="/login" />;
}
function HRRoute({ element }) {
    const { user } = useAuth();
    return user && user.role === "HR" ? element : <Navigate to="/home" />;
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <Navbar />
                <div className="container mx-auto p-4">
                    <Routes>
                        <Route path="/" element={<WelcomePage />} />
                        <Route path="/home" element={<HomePage />} />

                        <Route
                            path="/HRhome"
                            element={<HRRoute element={<HomePageHR />} />}
                        />
                        <Route path="/housing" element={<Housing />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegistrationPage />} />
                        <Route path="/profile/1" element={<ProtectedRoute element={<ProfilePage />} />} />
                        <Route path="/profile/2" element={<ProtectedRoute element={<EditProfilePage />} />} />
                        <Route path="*" element={<Navigate to="/home" />} />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;