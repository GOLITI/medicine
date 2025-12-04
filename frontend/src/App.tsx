import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';

// Auth pages
import AuthPage from './pages/auth/AuthPage';
import ProfilePage from './pages/auth/ProfilePage';

// Appointment pages
import AppointmentsPage from './pages/appointments/AppointmentsPage';
import AppointmentDetail from './pages/appointments/AppointmentDetail';
import BookAppointment from './pages/appointments/BookAppointment';
import ManageAppointments from './pages/appointments/ManageAppointments';

// Doctor pages
import DoctorsPage from './pages/doctor/DoctorsPage';
import DoctorProfile from './pages/doctor/DoctorProfile';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorEditFee from './pages/doctor/DoctorEditFee';
import ManagePricing from './pages/doctor/ManagePricing';
import Availability from './pages/doctor/Availability';

// General pages
import HomePage from './pages/general/HomePage';
import About from './pages/general/About';
import Contact from './pages/general/Contact';
import FAQ from './pages/general/FAQ';
import Help from './pages/general/Help';
import NotFound from './pages/general/NotFound';

// Legal pages
import Privacy from './pages/legal/Privacy';
import Terms from './pages/legal/Terms';
import Cookies from './pages/legal/Cookies';

// Feature pages
import ChatbotPage from './pages/features/ChatbotPage';
import Notifications from './pages/features/Notifications';
import Settings from './pages/features/Settings';

// Debug
import DebugUser from './pages/debug/DebugUser';

import RoleGuard from './components/RoleGuard';
import LoadingSpinner from './components/Common/LoadingSpinner';
import { Toaster } from 'react-hot-toast';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  return user ? children : <Navigate to="/auth" />;
};

// Public Route Component (redirect if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  return !user ? children : <Navigate to="/" />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/auth" 
        element={
          <PublicRoute>
            <AuthPage />
          </PublicRoute>
        } 
      />
      
      {/* Protected Routes */}
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <Layout>
              <HomePage />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/doctors" 
        element={
          <ProtectedRoute>
            <Layout>
              <DoctorsPage />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/doctors/:id" 
        element={
          <ProtectedRoute>
            <Layout>
              <DoctorProfile />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route 
        path="/doctors/:id/book" 
        element={
          <ProtectedRoute>
            <Layout>
              <BookAppointment />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route 
        path="/appointments" 
        element={
          <ProtectedRoute>
            <Layout>
              <AppointmentsPage />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/appointments/:id" 
        element={
          <ProtectedRoute>
            <Layout>
              <AppointmentDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route 
        path="/notifications"
        element={
          <ProtectedRoute>
            <Layout>
              <Notifications />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route 
        path="/chatbot" 
        element={
          <ProtectedRoute>
            <Layout>
              <ChatbotPage />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/profile" 
        element={
          <ProtectedRoute>
            <Layout>
              <ProfilePage />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route
        path="/debug"
        element={
          <ProtectedRoute>
            <Layout>
              <DebugUser />
            </Layout>
          </ProtectedRoute>
        }
      />
      {/* Doctor-only pages (scaffolds) */}
      <Route
        path="/doctor/dashboard"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["doctor"]}>
              <Layout>
                <DoctorDashboard />
              </Layout>
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/appointments"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["doctor"]}>
              <Layout>
                <ManageAppointments />
              </Layout>
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/availability"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["doctor"]}>
              <Layout>
                <Availability />
              </Layout>
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/edit-fee"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["doctor"]}>
              <Layout>
                <DoctorEditFee />
              </Layout>
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/pricing"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["doctor"]}>
              <Layout>
                <ManagePricing />
              </Layout>
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* Settings (protected) */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Layout>
              <Settings />
            </Layout>
        </ProtectedRoute>
        }
      />      {/* Public informational pages */}
      <Route path="/help" element={<Layout><Help /></Layout>} />
      <Route path="/contact" element={<Layout><Contact /></Layout>} />
      <Route path="/faq" element={<Layout><FAQ /></Layout>} />
      <Route path="/about" element={<Layout><About /></Layout>} />
      <Route path="/privacy" element={<Layout><Privacy /></Layout>} />
      <Route path="/terms" element={<Layout><Terms /></Layout>} />
      <Route path="/cookies" element={<Layout><Cookies /></Layout>} />
      
      {/* Catch all route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-right" />
      </Router>
    </AuthProvider>
  );
}

export default App;