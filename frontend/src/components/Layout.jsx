import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";

export default function Layout({ children }) {
  const { user, company, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const themeColor = company?.themeColor || "#1a56db";

  const navLinks =
    user?.role === "admin"
      ? [
          { to: "/dashboard", label: "Dashboard", icon: "📊" },
          { to: "/employees/new", label: "Add Employee", icon: "➕" },
          { to: "/company/settings", label: "Settings", icon: "⚙️" },
        ]
      : [{ to: "/profile", label: "My Profile", icon: "👤" }];

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#f1f5f9",
      }}
    >
      {/* Top Nav */}
      <nav
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
          position: "sticky",
          top: 0,
          zIndex: 100,
          boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 24px",
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Left */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {company?.logo ? (
              <img
                src={company.logo}
                alt={company.name}
                style={{ height: 36, objectFit: "contain" }}
              />
            ) : (
              <div
                style={{
                  width: 38,
                  height: 38,
                  background: `linear-gradient(135deg, ${themeColor}, ${themeColor}cc)`,
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: 800,
                  fontSize: 16,
                }}
              >
                {company?.name?.[0] || "H"}
              </div>
            )}
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a" }}>
                {company?.name || "HR Portal"}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500 }}>
                {user?.role === "admin" ? "👑 Admin" : "👤 Employee"}
              </div>
            </div>
          </div>

          {/* Center Nav Links */}
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  padding: "8px 16px",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  color: location.pathname === link.to ? themeColor : "#475569",
                  background:
                    location.pathname === link.to
                      ? `${themeColor}15`
                      : "transparent",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  transition: "all 0.2s",
                }}
              >
                {link.icon} {link.label}
              </Link>
            ))}
          </div>

          {/* Right */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
                {user?.username}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Logged in</div>
            </div>
            <button
              onClick={handleLogout}
              style={{
                padding: "8px 16px",
                background: "#fef2f2",
                color: "#ef4444",
                border: "1px solid #fecaca",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main
        style={{
          flex: 1,
          maxWidth: 1200,
          width: "100%",
          margin: "0 auto",
          padding: "32px 24px",
        }}
      >
        {children}
      </main>
    </div>
  );
}
