import {BrowserRouter as Router, Routes, Route, Navigate, useParams} from "react-router-dom";
import Navbar from "./components/Navbar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import HomePage from "./pages/HomePage";
import LoginPage from "./Pages/LoginPage";
import RegistrationPage from "./Pages/RegistrationPage";
import Housing from "./Pages/Housing";
import ProfilePage from "./Pages/ProfilePage.jsx";
import EditProfilePage from "./Pages/EditProfilePage.jsx";
import HomePageHR from "./Pages/HomePage-HR";
import WelcomePage from "./Pages/WelcomePage";
import OnboardingHomePage from "./Pages/OnboardingHomePage";
import OnboardingFormPage from "./Pages/OnboardingFormPage";
import HiringManagementPage from "./Pages/HiringManagementPage";
import EmployeeProfilesPage from "./Pages/EmployeeProfilesPage";
import HousingManagementPage from "./Pages/HousingManagementPage";
import OnboardingDocumentsPage from "./Pages/OnboardingDocumentsPage";
import HRPage from "./Pages/hr_housing.jsx"
import EmployeeProfileDetailPage from "./Pages/EmployeeProfileDetailPage";
import VisaStatusPage from "./Pages/VisaStatusPage";
import ApplicantProfileForHR from './Pages/ApplicantProfileForHR';
import HRApplicationViewPage from "./Pages/HRApplicationViewPage";


function ProtectedRoute({ element }) {
    const { user } = useAuth();
    return user ? element : <Navigate to="/login" />;
}

function HRRoute({ element }) {
    const { user } = useAuth();
    return user && user.role === "HR" ? element : <Navigate to="/home" />;
}
function ApplicantProfileForHRViaParams() {
    const { applicantId } = useParams();
    return <ApplicantProfileForHR applicantId={applicantId} />;
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <Navbar />
                <div className="container mx-auto p-4 mt-16">
                    <Routes>
                        <Route path="/" element={<WelcomePage />} />



                        {/* HR-Only Routes */}
                        <Route path="/hr/home" element={<HRRoute><HomePageHR /></HRRoute>} />
                        <Route path="/hr/hiring" element={<HRRoute><HiringManagementPage /></HRRoute>} />
                        <Route path="/hr/profiles" element={<HRRoute><EmployeeProfilesPage /></HRRoute>} />
                        <Route path="/hr/housing" element={<HRRoute><HousingManagementPage /></HRRoute>} />
                        <Route path="/hr/HR_housing" element={<HRRoute><HRPage /></HRRoute>} />
                        <Route path="/hr/visa-status" element={<HRRoute><VisaStatusPage /></HRRoute>} />
                        <Route path="/hr/application-view/:employeeId" element={<HRRoute><HRApplicationViewPage /></HRRoute>} />
                        <Route path="/hr/applicant/:applicantId" element={<HRRoute><ApplicantProfileForHRViaParams /></HRRoute>} />
                        <Route path="/employee/:id" element={<HRRoute><EmployeeProfileDetailPage /></HRRoute>} />
                        {/* Protected Routes (Logged-in users) */}
                        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
                        <Route path="/housing" element={<ProtectedRoute><Housing /></ProtectedRoute>} />
                        <Route path="/onboarding" element={<ProtectedRoute><OnboardingHomePage /></ProtectedRoute>} />
                        <Route path="/onboarding/form" element={<ProtectedRoute><OnboardingFormPage /></ProtectedRoute>} />
                        <Route path="/onboarding/documents" element={<ProtectedRoute><OnboardingDocumentsPage /></ProtectedRoute>} />
                        <Route path="/profile/1" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                        <Route path="/profile/2" element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />
                        <Route path="/visa-status" element={<ProtectedRoute><VisaStatusPage /></ProtectedRoute>} />


                        {/* Public Routes */}
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegistrationPage />} />


                        {/*<Route path="*" element={<Navigate to="/login" replace />} />*/}g

                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
