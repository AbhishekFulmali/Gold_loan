import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from '../../routes/ProtectedRoute';

// Feature Pages
import LoginPage from '../../features/auth/pages/LoginPage';
import DashboardPage from '../../features/dashboard/pages/DashboardPage';
import AdminUserManagement from '../../features/dashboard/pages/AdminUserManagement';
import AppraiserAttendancePage from '../../features/appraiserAttendance/pages/AppraiserAttendancePage';
import AppraiserProfilePage from '../../features/appraiserAttendance/pages/AppraiserProfilePage';
import AppraiserAttendanceReportPage from '../../features/appraiserAttendance/pages/AppraiserAttendanceReportPage';

import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../shared/constants/appConstants';

// Location-type DO route guard for User Management
function DoAdminRoute({ children }) {
  const { auth, role } = useAuth();
  const userLocationType = (auth?.user?.locationType || '').trim().toUpperCase();
  const isDO = userLocationType === 'DO' || userLocationType.includes('DO');

  if (role !== USER_ROLES.ADMIN || !isDO) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function AppRouter() {
  return (
    <Routes>
      {/* PUBLIC — Auth Layout */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* PROTECTED — Dashboard Layout (All Roles) */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[USER_ROLES.MAKER, USER_ROLES.CHECKER, USER_ROLES.ADMIN]}
          />
        }
      >
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Appraiser Attendance (Branch Maker) */}
          <Route
            element={<ProtectedRoute allowedRoles={[USER_ROLES.MAKER]} />}
          >
            <Route
              path="/appraiser-attendance"
              element={<AppraiserAttendancePage />}
            />
          </Route>

          {/* Appraiser Profile (Authorized Roles) */}
          <Route
            path="/appraiser-attendance/:appraiserId"
            element={<AppraiserProfilePage />}
          />

          {/* Report / MIS (All Authorized Roles) */}
          <Route
            path="/reports/appraiser-attendance"
            element={<AppraiserAttendanceReportPage />}
          />

          {/* Admin Routes */}
          <Route
            path="/admin/users"
            element={
              <DoAdminRoute>
                <AdminUserManagement />
              </DoAdminRoute>
            }
          />
        </Route>
      </Route>

      {/* Redirects */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
