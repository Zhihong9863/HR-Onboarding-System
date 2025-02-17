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
                        <Route path="/home" element={<HomePage />} />
                        <Route path="/hr/home" element={<HRRoute element={<HomePageHR />} />} />
                        <Route path="/housing" element={<Housing />} />
                        <Route path="/hr/HR_housing" element={<HRPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegistrationPage />} />
                        <Route path="/onboarding" element={<OnboardingHomePage />} />
                        <Route path="/onboarding/form" element={<OnboardingFormPage />} />
                        <Route
                            path="/onboarding/documents"
                            element={<ProtectedRoute element={<OnboardingDocumentsPage />} />}
                        />
                        <Route path="/profile/1" element={<ProtectedRoute element={<ProfilePage />} />} />
                        <Route path="/profile/2" element={<ProtectedRoute element={<EditProfilePage />} />} />
                        <Route path="/visa-status" element={<VisaStatusPage />} />
                        <Route path="/hr/hiring" element={<HiringManagementPage />} />
                        <Route path="/hr/application-view/:employeeId" element={<HRApplicationViewPage />} />
                        <Route path="/hr/profiles" element={<EmployeeProfilesPage />} />
                        <Route path="/hr/housing" element={<HousingManagementPage />} />
                        <Route path="/hr/applicant/:applicantId" element={<ApplicantProfileForHRViaParams />} />
                        <Route path="/employee/:id" element={<EmployeeProfileDetailPage />} />
                        <Route path="*" element={<Navigate to="/home" replace />} />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
