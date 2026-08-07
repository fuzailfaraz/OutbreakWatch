import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './AppContext';
import SplashScreen from './SplashScreen';
import Login from './Login';
import PatientDashboard from './PatientDashboard';
import ReportSymptoms from './ReportSymptoms';
import ReportSubmitted from './ReportSubmitted';
import DiagnosisAdvice from './DiagnosisAdvice';
import FollowUpChat from './FollowUpChat';
import DoctorDashboard from './DoctorDashboard';
import CaseReview from './CaseReview';
import DiagnosisForm from './DiagnosisForm';
import SectorRiskMap from './SectorRiskMap';
import FlaggedCluster from './FlaggedCluster';
import EscalationAlert from './EscalationAlert';
import SectorImpactAnalysis from './SectorImpactAnalysis';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Splash screen & Auth */}
          <Route path="/" element={<SplashScreen />} />
          <Route path="/login" element={<Login />} />
          
          {/* Patient Routes */}
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/report" element={<ReportSymptoms />} />
          <Route path="/patient/report-submitted" element={<ReportSubmitted />} />
          <Route path="/patient/diagnosis-advice/:id" element={<DiagnosisAdvice />} />
          <Route path="/patient/followup-chat/:id" element={<FollowUpChat />} />
          
          {/* Doctor Routes */}
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/case-review/:id" element={<CaseReview />} />
          <Route path="/doctor/diagnosis-form/:id" element={<DiagnosisForm />} />
          <Route path="/doctor/risk-map" element={<SectorRiskMap />} />
          <Route path="/doctor/cluster/:clusterId" element={<FlaggedCluster />} />
          <Route path="/doctor/escalation-alert/:escalationId" element={<EscalationAlert />} />
          <Route path="/doctor/impact-analysis" element={<SectorImpactAnalysis />} />
          
          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
