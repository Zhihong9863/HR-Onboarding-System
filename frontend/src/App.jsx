import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";


import HomePage from "./pages/HomePage";
import LoginPage from "./Pages/loginPage";
import RegistrationPage from "./Pages/registrationPage";
import Housing from "./Pages/Housing";
import ProfilePage from "./Pages/ProfilePage.jsx";
import EditProfilePage from "./Pages/EditProfilePage.jsx";
import visaStatusPage from "./Pages/VisaStatusPage";
import {useEffect} from "react";
import {AuthProvider} from "./context/AuthContext";
import VisaStatusPage from "./Pages/VisaStatusPage";

function ProtectedRoute({ element }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("jwt");
        setIsAuthenticated(!!token);
    }, []);

    return isAuthenticated ? element : <Navigate to="/login" />;
}

function App() {
    return (

    <AuthProvider> {/* make sure Navbar inside the AuthProvider */}
        <Router>
            <Navbar />
            <div className="container mx-auto p-4">
                <Routes>
                    <Route path="/" element={<HomePage/>}/>
                    <Route path="/home" element={<HomePage/>}/>
                    <Route path="/housing" element={<Housing />} />
                    <Route path="/login" element={<LoginPage/>}/>
                    <Route path="/register" element={<RegistrationPage />} />
                    <Route path="/profile/1" element={<ProfilePage />} />
                    <Route path="/profile/2" element={<EditProfilePage />} />
                    <Route path="/visa-status" element={<VisaStatusPage />} />
                    <Route path="*" element={<Navigate to="/home"/>}/>
                </Routes>
            </div>
        </Router>
    </AuthProvider>

    );
}

export default App;
