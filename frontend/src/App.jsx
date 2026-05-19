import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./components/Dashboard";
import WorkoutTracker from "./components/WorkoutTracker";
import NutritionTracker from "./components/NutritionTracker";
import ProgressTracker from "./components/ProgressTracker";
import Analytics from "./components/Analytics";
import Profile from "./components/Profile";
import useSocket from "./hooks/useSocket";
import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminUsers from "./admin/AdminUsers";
import { ThemeProvider } from "./context/ThemeContext";
import SettingsPage from "./components/Settings";
import Reminders from "./components/Reminders";
import { NotificationProvider } from "./context/NotificationContext";
import ModernNotification from "./components/ModernNotification";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import { useState } from "react";
import Reports from "./components/Reports";
import Support from "./components/Support";

// ✅ USER PROTECTION
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/login" replace />;
};

// ✅ USER LAYOUT (THEME FIXED)
const Layout = ({ children }) => (
  <div
    style={{
      minHeight: "100vh",
      background: "var(--bg-color)",
      color: "var(--text-color)",
      transition: "all 0.3s ease",
    }}
  >
    <Navbar />
    <main
      style={{
        maxWidth: "1280px",
        margin: "0 auto",
        padding: window.innerWidth < 768 ? "88px 16px 40px" : "88px 20px 40px",
      }}
    >
      {children}
    </main>
  </div>
);

// ✅ ADMIN LAYOUT WRAPPER
const AdminLayoutWrapper = () => {
  const [page, setPage] = useState("dashboard");

  return (
    <AdminLayout setPage={setPage}>
      {page === "dashboard" && <AdminDashboard />}
      {page === "users" && <AdminUsers />}
    </AdminLayout>
  );
};

// ✅ ROUTES
const AppRoutes = () => {
  const { user } = useAuth();
  useSocket();
  return (
    <Routes>
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayoutWrapper />
          </AdminRoute>
        }
      />
      <Route
        path="/"
        element={
          user ? (
            user.role === "admin" ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          ) : (
            <Home />
          )
        }
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/login"
        element={
          user ? (
            user.role === "admin" ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          ) : (
            <Login />
          )
        }
      />
      <Route path="/support" element={
  <ProtectedRoute>
    <Layout>
      <Support />
    </Layout>
  </ProtectedRoute>
}/>
      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <Register />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Layout>
              <Reports />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/workouts"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkoutTracker />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/nutrition"
        element={
          <ProtectedRoute>
            <Layout>
              <NutritionTracker />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/progress"
        element={
          <ProtectedRoute>
            <Layout>
              <ProgressTracker />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Layout>
              <Analytics />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reminders"
        element={
          <ProtectedRoute>
            <Layout>
              <Reminders />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Layout>
              <SettingsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// ✅ MAIN APP
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <NotificationProvider>
            <AppRoutes />
            <ModernNotification />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  background: "var(--card-bg)", // ✅ FIXED
                  color: "var(--text-color)", // ✅ FIXED
                  border: "1px solid var(--border-color)",
                  borderRadius: "12px",
                  fontSize: "14px",
                  fontWeight: "500",
                },
              }}
            />
          </NotificationProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
