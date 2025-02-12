import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./Pages/HomePage";
import RegistrationPage from "./Pages/registrationPage";
import LoginPage from "./Pages/loginPage";
import Housing from "./Pages/Housing";

function App() {
    return (
        <Router>
            <Navbar />
            <div style={{ marginTop: "60px" }}>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/housing" element={<Housing />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegistrationPage />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
