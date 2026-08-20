import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/auth/Login';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import Students from './pages/admin/Students';
import Teachers from './pages/admin/Teachers';
import Departments from './pages/admin/Departments';
import Subjects from './pages/admin/Subjects';
import AttendanceReports from './pages/admin/AttendanceReports';

// Staff Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StartAttendance from './pages/teacher/StartAttendance';
import AssignedSubjects from './pages/teacher/AssignedSubjects';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import Profile from './pages/student/Profile';
import FaceRegistration from './pages/student/FaceRegistration';
import StudentAttendanceHistory from './pages/student/AttendanceHistory';
import TeacherAttendanceHistory from './pages/teacher/AttendanceHistory';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Admin Protected Routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
      <Route path="/admin/teachers" element={<ProtectedRoute><Teachers /></ProtectedRoute>} />
      <Route path="/admin/academics" element={<ProtectedRoute><Departments /></ProtectedRoute>} />
      <Route path="/admin/departments" element={<ProtectedRoute><Departments /></ProtectedRoute>} />
      <Route path="/admin/subjects" element={<ProtectedRoute><Subjects /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute><AttendanceReports /></ProtectedRoute>} />

      {/* Staff / Teacher Protected Routes */}
      <Route path="/teacher/dashboard" element={<ProtectedRoute><TeacherDashboard /></ProtectedRoute>} />
      <Route path="/teacher/live" element={<ProtectedRoute><StartAttendance /></ProtectedRoute>} />
      <Route path="/teacher/subjects" element={<ProtectedRoute><AssignedSubjects /></ProtectedRoute>} />
      <Route path="/teacher/history" element={<ProtectedRoute><TeacherAttendanceHistory /></ProtectedRoute>} />

      {/* Student Protected Routes */}
      <Route path="/student/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/student/face-registration" element={<ProtectedRoute><FaceRegistration /></ProtectedRoute>} />
      <Route path="/student/attendance" element={<ProtectedRoute><StudentAttendanceHistory /></ProtectedRoute>} />

      {/* Fallback Navigation Redirect */}
      <Route
        path="*"
        element={
          <Navigate
            to={
              user
                ? user.role === 'student'
                  ? '/student/dashboard'
                  : user.role === 'teacher'
                  ? '/teacher/dashboard'
                  : '/admin/dashboard'
                : '/login'
            }
            replace
          />
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
