import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from '../components/guards/ProtectedRoute';
import RoleGuard from '../components/guards/RoleGuard';
import DashboardLayout from '../components/layout/DashboardLayout';
import PublicLayout from '../components/layout/PublicLayout';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';

// Lazy load pages
const Landing = lazy(() => import('../pages/Landing'));
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const ForgotPassword = lazy(() => import('../pages/ForgotPassword'));
const ResetPassword = lazy(() => import('../pages/ResetPassword'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const MedicalProfile = lazy(() => import('../pages/MedicalProfile'));
const Reports = lazy(() => import('../pages/Reports'));
const EmergencyContacts = lazy(() => import('../pages/EmergencyContacts'));
const MyQR = lazy(() => import('../pages/MyQR'));
const PublicEmergency = lazy(() => import('../pages/PublicEmergency'));
const SharingAccess = lazy(() => import('../pages/SharingAccess'));
const AccessLogs = lazy(() => import('../pages/AccessLogs'));
const AIAssistant = lazy(() => import('../pages/AIAssistant'));
const Settings = lazy(() => import('../pages/Settings'));
const DoctorScanner = lazy(() => import('../pages/DoctorScanner'));
const DoctorDashboard = lazy(() => import('../pages/DoctorDashboard'));
const AdminDashboard = lazy(() => import('../pages/AdminDashboard'));
const NotFound = lazy(() => import('../pages/NotFound'));

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            <LoadingSkeleton lines={6} />
          </div>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function DashboardPage({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <SuspenseWrapper>{children}</SuspenseWrapper>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/"
        element={
          <PublicLayout>
            <SuspenseWrapper><Landing /></SuspenseWrapper>
          </PublicLayout>
        }
      />
      <Route
        path="/login"
        element={
          <PublicLayout>
            <SuspenseWrapper><Login /></SuspenseWrapper>
          </PublicLayout>
        }
      />
      <Route
        path="/register"
        element={
          <PublicLayout>
            <SuspenseWrapper><Register /></SuspenseWrapper>
          </PublicLayout>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicLayout>
            <SuspenseWrapper><ForgotPassword /></SuspenseWrapper>
          </PublicLayout>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicLayout>
            <SuspenseWrapper><ResetPassword /></SuspenseWrapper>
          </PublicLayout>
        }
      />

      {/* Public emergency page — NO layout, standalone, mobile-first */}
      <Route
        path="/emergency/:token"
        element={<SuspenseWrapper><PublicEmergency /></SuspenseWrapper>}
      />

      {/* Protected dashboard routes */}
      <Route path="/dashboard" element={<DashboardPage><Dashboard /></DashboardPage>} />
      <Route path="/profile" element={<DashboardPage><MedicalProfile /></DashboardPage>} />
      <Route path="/reports" element={<DashboardPage><Reports /></DashboardPage>} />
      <Route path="/contacts" element={<DashboardPage><EmergencyContacts /></DashboardPage>} />
      <Route path="/qr" element={<DashboardPage><MyQR /></DashboardPage>} />
      <Route path="/sharing" element={<DashboardPage><SharingAccess /></DashboardPage>} />
      <Route path="/access-logs" element={<DashboardPage><AccessLogs /></DashboardPage>} />
      <Route path="/ai" element={<DashboardPage><AIAssistant /></DashboardPage>} />
      <Route path="/settings" element={<DashboardPage><Settings /></DashboardPage>} />

      {/* Doctor routes */}
      <Route
        path="/scanner"
        element={
          <DashboardPage>
            <RoleGuard allowedRoles={['doctor', 'admin']}>
              <DoctorScanner />
            </RoleGuard>
          </DashboardPage>
        }
      />
      <Route
        path="/doctor-patients"
        element={
          <DashboardPage>
            <RoleGuard allowedRoles={['doctor', 'admin']}>
              <DoctorDashboard />
            </RoleGuard>
          </DashboardPage>
        }
      />

      {/* Admin routes */}
      <Route
        path="/admin"
        element={
          <DashboardPage>
            <RoleGuard allowedRoles={['admin']}>
              <AdminDashboard />
            </RoleGuard>
          </DashboardPage>
        }
      />

      {/* 404 */}
      <Route
        path="*"
        element={
          <PublicLayout>
            <SuspenseWrapper><NotFound /></SuspenseWrapper>
          </PublicLayout>
        }
      />
    </Routes>
  );
}
