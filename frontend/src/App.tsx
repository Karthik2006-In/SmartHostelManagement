
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';

import StudentLogin from './pages/auth/StudentLogin';
import WardenLogin from './pages/auth/WardenLogin';
import ManagementLogin from './pages/auth/ManagementLogin';
import StudentLayout from './components/layout/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import RaiseComplaint from './pages/student/RaiseComplaint';
import ApplyOutpass from './pages/student/ApplyOutpass';
import MyComplaints from './pages/student/MyComplaints';
import MyOutpasses from './pages/student/MyOutpasses';
import StudentProfile from './pages/student/StudentProfile';
import WardenLayout from './components/layout/WardenLayout';
import WardenDashboard from './pages/warden/WardenDashboard';
import WardenComplaints from './pages/warden/WardenComplaints';
import WardenOutpassRequests from './pages/warden/WardenOutpassRequests';
import WardenApprovedOutpasses from './pages/warden/WardenApprovedOutpasses';
import WardenProfile from './pages/warden/WardenProfile';
import SecurityLogin from './pages/auth/SecurityLogin';
import { StudentPortalProvider } from './context/StudentPortalContext';
import ManagementLayout from './components/layout/ManagementLayout';
import ManagementDashboard from './pages/management/ManagementDashboard';
import ManagementComplaints from './pages/management/ManagementComplaints';
import ManagementOutpass from './pages/management/ManagementOutpass';
import ManagementUsers from './pages/management/ManagementUsers';
import ManagementAnalytics from './pages/management/ManagementAnalytics';
import ManagementReports from './pages/management/ManagementReports';
import ManagementSettings from './pages/management/ManagementSettings';


function App() {
  return (
    <StudentPortalProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          {/* Auth Routes */}
          <Route path="/auth/student" element={<StudentLogin />} />
          <Route path="/auth/warden" element={<WardenLogin />} />
          <Route path="/auth/management" element={<ManagementLogin />} />

          {/* Student Portal */}
          <Route path="/student" element={<StudentLayout />}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="raise-complaint" element={<RaiseComplaint />} />
            <Route path="my-complaints" element={<MyComplaints />} />
            <Route path="apply-outpass" element={<ApplyOutpass />} />
            <Route path="my-outpasses" element={<MyOutpasses />} />
            <Route path="profile" element={<StudentProfile />} />
          </Route>

          {/* Warden Portal */}
          <Route path="/warden" element={<WardenLayout />}>
            <Route path="dashboard" element={<WardenDashboard />} />
            <Route path="complaints" element={<WardenComplaints />} />
            <Route path="outpass-requests" element={<WardenOutpassRequests />} />
            <Route path="approved-outpasses" element={<WardenApprovedOutpasses />} />
            <Route path="profile" element={<WardenProfile />} />
          </Route>

          {/* Management Portal */}
          <Route path="/management" element={<ManagementLayout />}>
            <Route path="dashboard" element={<ManagementDashboard />} />
            <Route path="complaints" element={<ManagementComplaints />} />
            <Route path="outpass" element={<ManagementOutpass />} />
            <Route path="users" element={<ManagementUsers />} />
            <Route path="analytics" element={<ManagementAnalytics />} />
            <Route path="reports" element={<ManagementReports />} />
            <Route path="settings" element={<ManagementSettings />} />

          </Route>

          {/* Security Gate */}
          <Route path="/security-login" element={<SecurityLogin />} />

          {/* Catch all */}
          <Route path="*" element={<div className="p-8 text-center text-red-500"><h1 className="text-2xl font-bold">404 - Page Not Found</h1></div>} />
        </Routes>
      </BrowserRouter>
    </StudentPortalProvider>
  );
}

export default App;
