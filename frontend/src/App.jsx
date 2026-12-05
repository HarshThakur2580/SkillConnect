import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser } from './features/auth/authSlice';

import ToastContainer from './components/common/ToastContainer';
import SunlightCursor from './components/common/SunlightCursor';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

import DashboardPage from './pages/dashboard/DashboardPage';
import ProfilePage from './pages/profile/ProfilePage';
import ProjectDiscoveryPage from './pages/projects/ProjectDiscoveryPage';
import ProjectFormPage from './pages/projects/ProjectFormPage';
import MyProjectsPage from './pages/projects/MyProjectsPage';
import ProjectDetailPage from './pages/projects/ProjectDetailPage';
import StudentDiscoveryPage from './pages/students/StudentDiscoveryPage';
import StudentProfileDetailPage from './pages/students/StudentProfileDetailPage';
import RequestsPage from './pages/requests/RequestsPage';
import TeamsPage from './pages/teams/TeamsPage';
import TeamDetailPage from './pages/teams/TeamDetailPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

export default function App() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, token, user]);

  return (
    <BrowserRouter>
      <SunlightCursor />
      <ToastContainer />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Protected Workspace Routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/projects" element={<ProjectDiscoveryPage />} />
          <Route path="/projects/create" element={<ProjectFormPage />} />
          <Route path="/projects/:id/edit" element={<ProjectFormPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/my-projects" element={<MyProjectsPage />} />
          <Route path="/students" element={<StudentDiscoveryPage />} />
          <Route path="/students/:id" element={<StudentProfileDetailPage />} />
          <Route path="/requests" element={<RequestsPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/teams/:id" element={<TeamDetailPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
