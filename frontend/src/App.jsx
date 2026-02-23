import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";

// Pages
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import CreateEmployeePage from "./pages/CreateEmployeePage";
import EditEmployeePage from "./pages/EditEmployeePage";
import CardPage from "./pages/CardPage";
import VerifyPage from "./pages/VerifyPage";
import NotFoundPage from "./pages/NotFoundPage";
import CompanySettingsPage from "./pages/CompanySettingsPage";

const Protected = ({ children, role }) => {
  const { user, loading } = useAuthStore();

  if (loading)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            border: "3px solid #e2e8f0",
            borderTopColor: "#1a56db",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );

  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role)
    return (
      <Navigate
        to={user.role === "admin" ? "/dashboard" : "/profile"}
        replace
      />
    );

  return children;
};

export default function App() {
  const fetchMe = useAuthStore((s) => s.fetchMe);

  useEffect(() => {
    fetchMe();
  }, []);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: 14 },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Direct Card View — no OTP required */}
        <Route path="/:companySlug/hr/:employeeId" element={<CardPage />} />

        {/* QR Scan target — OTP verification required */}
        <Route
          path="/verify/:companySlug/:employeeId"
          element={<VerifyPage />}
        />

        <Route
          path="/dashboard"
          element={
            <Protected role="admin">
              <AdminDashboard />
            </Protected>
          }
        />
        <Route
          path="/employees/new"
          element={
            <Protected role="admin">
              <CreateEmployeePage />
            </Protected>
          }
        />
        <Route
          path="/employees/:id/edit"
          element={
            <Protected role="admin">
              <EditEmployeePage />
            </Protected>
          }
        />
        <Route
          path="/company/settings"
          element={
            <Protected role="admin">
              <CompanySettingsPage />
            </Protected>
          }
        />

        <Route
          path="/profile"
          element={
            <Protected role="employee">
              <EmployeeDashboard />
            </Protected>
          }
        />

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
