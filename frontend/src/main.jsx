import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import RegistrationPage from "./Pages/registrationPage.jsx";
import LoginPage from "./Pages/loginPage.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RegistrationPage />
  </StrictMode>,
)
