import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import OnboardingPage from "./pages/OnboardingPage";
import CareerPredictionPage from "./pages/CareerPredictionPage";
import StudentDashboard from "./pages/StudentDashboard";
import RecommendationPage from "./pages/RecommendationPage";
import RoadmapPage from "./pages/RoadmapPage";
import ResourcesPage from "./pages/ResourcesPage";
import TestPage from "./pages/TestPage";
import ChatPage from "./pages/ChatPage";
import ProgressPage from "./pages/ProgressPage";
import ProfilePage from "./pages/ProfilePage";

function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        
        {/* New Adaptive Mentor Flow */}
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/career-prediction" element={<CareerPredictionPage />} />
        
        {/* Protected Routes */}
        <Route path="/dashboard" element={<StudentDashboard />} />
        <Route path="/career-recommendation" element={<RecommendationPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/test" element={<TestPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
