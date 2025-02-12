import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import RegistrationPage from "./Pages/registrationPage.jsx";
import LoginPage from "./Pages/loginPage.jsx";
import HomePage from "./Pages/homePage.jsx";
import NavigationBar from "./components/NavigationBar.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <Router>
          <NavigationBar /> {/*  Always visible on all pages */}
          <Routes>
              {/* Default route redirects to HomePage */}
              <Route path="/" element={<HomePage />} />
              <Route path="/register" element={<RegistrationPage />} />
              {/* If the route doesn't match, redirect to Home */}
              <Route path="*" element={<Navigate to="/" />} />
          </Routes>
      </Router>
  </StrictMode>,
)
