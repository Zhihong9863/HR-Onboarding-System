import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";


import HomePage from "./pages/HomePage";
import LoginPage from "./Pages/loginPage";
import RegistrationPage from "./Pages/registrationPage";
import Housing from "./Pages/Housing";
import ProfilePage from "./Pages/ProfilePage.jsx";
import EditProfilePage from "./Pages/EditProfilePage.jsx";


function App() {
    return (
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
                    <Route path="/edit-profile" element={<EditProfilePage />} />
                    <Route path="*" element={<Navigate to="/home"/>}/>
                </Routes>
            </div>
        </Router>
    );
}

export default App;
