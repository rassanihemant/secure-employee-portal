import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";
import {
  MdOutlineDashboard,
  MdPersonAddAlt1,
  MdSettings,
  MdPerson,
  MdLogout,
} from "react-icons/md";

export default function Layout({ children }) {
  const { user, company, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const themeColor = company?.themeColor || "#0f4c81";
  const accentColor = company?.accentColor || "#d4af37";

  const navLinks =
    user?.role === "admin"
      ? [
          { to: "/dashboard", label: "Dashboard", Icon: MdOutlineDashboard },
          {
            to: "/employees/new",
            label: "Add Employee",
            Icon: MdPersonAddAlt1,
          },
          { to: "/company/settings", label: "Settings", Icon: MdSettings },
        ]
      : [{ to: "/profile", label: "My Profile", Icon: MdPerson }];

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* ── Sidebar ── */}
      <nav
        className="d-flex flex-column flex-shrink-0 text-white"
        style={{
          width: sidebarOpen ? 240 : 70,
          minHeight: "100vh",
          background: `linear-gradient(175deg, ${themeColor} 0%, #071e3d 100%)`,
          transition: "width 0.22s ease",
          overflow: "hidden",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 1040,
          boxShadow: "4px 0 20px rgba(0,0,0,0.2)",
        }}
        onMouseEnter={() => setSidebarOpen(true)}
        onMouseLeave={() => setSidebarOpen(false)}
      >
        {/* Brand */}
        <div
          className="d-flex align-items-center gap-2 px-3"
          style={{
            height: 70,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            whiteSpace: "nowrap",
          }}
        >
          {company?.logo ? (
            <img
              src={company.logo}
              alt={company?.name || "Logo"}
              className="rounded flex-shrink-0 bg-white p-1"
              style={{ width: 38, height: 38, objectFit: "contain" }}
            />
          ) : (
            <div
              className="d-flex align-items-center justify-content-center rounded-2 fw-bold flex-shrink-0"
              style={{
                width: 38,
                height: 38,
                background: accentColor,
                color: "#071e3d",
                fontSize: 16,
              }}
            >
              {company?.name?.[0]?.toUpperCase() || "H"}
            </div>
          )}

          <div
            className="overflow-hidden"
            style={{
              opacity: sidebarOpen ? 1 : 0,
              transition: "opacity 0.18s ease",
              whiteSpace: "nowrap",
            }}
          >
            <div className="fw-bold text-white" style={{ fontSize: 14 }}>
              {company?.name || "HR Portal"}
            </div>
            <div
              className="text-uppercase fw-semibold"
              style={{
                fontSize: 10,
                color: accentColor,
                letterSpacing: "0.07em",
              }}
            >
              {user?.role === "admin" ? "Administrator" : "Employee"}
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <ul className="nav flex-column flex-grow-1 px-2 py-3 gap-1 list-unstyled">
          {navLinks.map(({ to, label, Icon }) => {
            const active =
              location.pathname === to ||
              (to !== "/dashboard" && location.pathname.startsWith(to));

            return (
              <li key={to} className="nav-item">
                <Link
                  to={to}
                  title={!sidebarOpen ? label : undefined}
                  className="nav-link d-flex align-items-center gap-2 rounded-2 px-2 py-2"
                  style={{
                    color: active ? "#fff" : "rgba(255,255,255,0.55)",
                    background: active ? `${accentColor}22` : "transparent",
                    borderLeft: active
                      ? `3px solid ${accentColor}`
                      : "3px solid transparent",
                    fontWeight: active ? 700 : 400,
                    fontSize: 14,
                    whiteSpace: "nowrap",
                    transition: "background 0.15s, color 0.15s",
                  }}
                >
                  <Icon
                    size={20}
                    className="flex-shrink-0"
                    style={{
                      color: active ? accentColor : "rgba(255,255,255,0.55)",
                    }}
                  />
                  <span
                    style={{
                      opacity: sidebarOpen ? 1 : 0,
                      transition: "opacity 0.18s ease",
                    }}
                  >
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Footer: user + logout */}
        <div
          className="px-2 pb-3 pt-2"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.1)",
            whiteSpace: "nowrap",
          }}
        >
          {/* Signed in as */}
          <div
            className="px-2 mb-2 overflow-hidden"
            style={{
              opacity: sidebarOpen ? 1 : 0,
              maxHeight: sidebarOpen ? 40 : 0,
              transition: "opacity 0.18s ease, max-height 0.18s ease",
            }}
          >
            <div className="text-white-50" style={{ fontSize: 11 }}>
              Signed in as
            </div>
            <div className="text-white fw-semibold" style={{ fontSize: 13 }}>
              {user?.username}
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            title={!sidebarOpen ? "Logout" : undefined}
            className="btn btn-sm w-100 d-flex align-items-center gap-2 rounded-2"
            style={{
              justifyContent: sidebarOpen ? "flex-start" : "center",
              background: "rgba(239,68,68,0.12)",
              border: "1px solid rgba(239,68,68,0.3)",
              color: "#fca5a5",
              fontSize: 13,
              fontWeight: 600,
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.28)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.12)";
              e.currentTarget.style.color = "#fca5a5";
            }}
          >
            <MdLogout size={17} className="flex-shrink-0" />
            <span
              style={{
                opacity: sidebarOpen ? 1 : 0,
                transition: "opacity 0.18s ease",
              }}
            >
              Logout
            </span>
          </button>
        </div>
      </nav>

      {/* ── Page Wrapper ── */}
      <div
        className="d-flex flex-column flex-grow-1 min-vh-100"
        style={{ marginLeft: 70 }}
      >
        {/* Top Header */}
        <header
          className="d-flex align-items-center justify-content-between bg-white border-bottom px-4 sticky-top shadow-sm"
          style={{ height: 64, zIndex: 1030 }}
        >
          {/* Page Title */}
          <div>
            <div className="fw-bold text-dark" style={{ fontSize: 17 }}>
              {getPageTitle(location.pathname)}
            </div>
            <div className="text-muted" style={{ fontSize: 12 }}>
              {new Date().toLocaleDateString("en-PK", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>

          {/* User Badge */}
          <div className="d-flex align-items-center gap-2 rounded-pill border bg-light px-3 py-1">
            <div
              className="d-flex align-items-center justify-content-center rounded-circle fw-bold text-white flex-shrink-0"
              style={{
                width: 32,
                height: 32,
                background: themeColor,
                fontSize: 13,
              }}
            >
              {user?.username?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <div
                className="fw-semibold text-dark"
                style={{ fontSize: 13, lineHeight: 1.2 }}
              >
                {user?.username}
              </div>
              <div className="text-muted" style={{ fontSize: 11 }}>
                {user?.role === "admin" ? "Administrator" : "Employee"}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow-1 p-4">
          <div className="container-xl px-0">{children}</div>
        </main>

        {/* Footer */}
        <footer className="bg-white border-top d-flex align-items-center justify-content-between px-4 py-3">
          <small className="text-muted">
            © {new Date().getFullYear()} {company?.name || "HR Portal"}. All
            rights reserved.
          </small>
          <small className="text-secondary">Employee ID Card System</small>
        </footer>
      </div>
    </div>
  );
}

function getPageTitle(pathname) {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/employees/new") return "Add New Employee";
  if (pathname === "/company/settings") return "Company Settings";
  if (pathname === "/profile") return "My Profile";
  if (pathname.startsWith("/employees/")) return "Employee Details";
  return "HR Portal";
}
