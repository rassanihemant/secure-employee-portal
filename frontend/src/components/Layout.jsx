import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";

const SIDEBAR_COLLAPSED = 68;
const SIDEBAR_EXPANDED = 240;

export default function Layout({ children }) {
  const { user, company, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [hovered, setHovered] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const themeColor = company?.themeColor || "#0f4c81";
  const accentColor = company?.accentColor || "#d4af37";

  const expanded = hovered;
  const sideW = expanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED;

  const navLinks =
    user?.role === "admin"
      ? [
          { to: "/dashboard", label: "Dashboard", Icon: DashIcon },
          { to: "/employees/new", label: "Add Employee", Icon: AddIcon },
          { to: "/company/settings", label: "Settings", Icon: CogIcon },
        ]
      : [{ to: "/profile", label: "My Profile", Icon: UserIcon }];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#f0f4f8",
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      }}
    >
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: sideW,
          minHeight: "100vh",
          background: `linear-gradient(175deg, ${themeColor} 0%, #071e3d 100%)`,
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 200,
          transition: "width 0.22s cubic-bezier(.4,0,.2,1)",
          overflow: "hidden",
          boxShadow: "4px 0 24px rgba(0,0,0,0.18)",
        }}
      >
        <div
          style={{
            height: 72,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 15px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          {company?.logo ? (
            <img
              src={company.logo}
              alt={company?.name || "Logo"}
              style={{
                width: 38,
                height: 38,
                objectFit: "contain",
                borderRadius: 8,
                flexShrink: 0,
                background: "#ffffff",
                padding: 2,
              }}
            />
          ) : (
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: `linear-gradient(135deg, ${accentColor}, ${accentColor}99)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 17,
                color: "#071e3d",
                flexShrink: 0,
                boxShadow: `0 2px 12px ${accentColor}55`,
              }}
            >
              {company?.name?.[0]?.toUpperCase() || "H"}
            </div>
          )}

          <div
            style={{
              opacity: expanded ? 1 : 0,
              transform: expanded ? "translateX(0)" : "translateX(-8px)",
              transition: "opacity 0.18s ease, transform 0.18s ease",
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            <div
              style={{
                fontWeight: 700,
                fontSize: 14,
                color: "#ffffff",
                letterSpacing: "0.01em",
                lineHeight: 1.3,
              }}
            >
              {company?.name || "HR Portal"}
            </div>
            <div
              style={{
                fontSize: 11,
                color: accentColor,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                marginTop: 2,
              }}
            >
              {user?.role === "admin" ? "Administrator" : "Employee"}
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "12px 8px", overflow: "hidden" }}>
          {navLinks.map(({ to, label, Icon }) => {
            const active =
              location.pathname === to ||
              (to !== "/dashboard" && location.pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                title={!expanded ? label : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "11px 10px",
                  borderRadius: 10,
                  textDecoration: "none",
                  color: active ? "#ffffff" : "rgba(255,255,255,0.55)",
                  background: active
                    ? `linear-gradient(90deg, ${accentColor}28, ${accentColor}10)`
                    : "transparent",
                  borderLeft: active
                    ? `3px solid ${accentColor}`
                    : "3px solid transparent",
                  fontWeight: active ? 700 : 500,
                  fontSize: 14,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  marginBottom: 2,
                  transition: "background 0.15s ease, color 0.15s ease",
                }}
              >
                <Icon
                  size={19}
                  color={active ? accentColor : "rgba(255,255,255,0.55)"}
                />
                <span
                  style={{
                    opacity: expanded ? 1 : 0,
                    transform: expanded ? "translateX(0)" : "translateX(-6px)",
                    transition: "opacity 0.18s ease, transform 0.18s ease",
                  }}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.08)",
            padding: "12px 8px",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              opacity: expanded ? 1 : 0,
              maxHeight: expanded ? 40 : 0,
              overflow: "hidden",
              transition: "opacity 0.18s ease, max-height 0.18s ease",
              paddingLeft: 10,
              marginBottom: expanded ? 10 : 0,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,0.38)",
                fontWeight: 500,
              }}
            >
              Signed in as
            </div>
            <div
              style={{
                fontSize: 13,
                color: "#ffffff",
                fontWeight: 600,
                marginTop: 1,
              }}
            >
              {user?.username}
            </div>
          </div>

          <button
            onClick={handleLogout}
            title={!expanded ? "Logout" : undefined}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: expanded ? "flex-start" : "center",
              gap: 8,
              padding: "9px 10px",
              background: "rgba(239,68,68,0.12)",
              color: "#fca5a5",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              transition: "background 0.15s ease, color 0.15s ease",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.25)";
              e.currentTarget.style.color = "#ffffff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.12)";
              e.currentTarget.style.color = "#fca5a5";
            }}
          >
            <LogoutIcon size={16} />
            <span
              style={{
                opacity: expanded ? 1 : 0,
                transition: "opacity 0.18s ease",
              }}
            >
              Logout
            </span>
          </button>
        </div>
      </aside>

      <div
        style={{
          marginLeft: SIDEBAR_COLLAPSED,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        <header
          style={{
            height: 64,
            background: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 32px",
            position: "sticky",
            top: 0,
            zIndex: 100,
            boxShadow: "0 1px 6px rgba(0,0,0,0.04)",
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 17, color: "#0f172a" }}>
              {getPageTitle(location.pathname)}
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 1 }}>
              {new Date().toLocaleDateString("en-PK", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 40,
              padding: "6px 16px 6px 8px",
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${themeColor}, ${themeColor}bb)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
                flexShrink: 0,
              }}
            >
              {user?.username?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#0f172a",
                  lineHeight: 1.2,
                }}
              >
                {user?.username}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>
                {user?.role === "admin" ? "Administrator" : "Employee"}
              </div>
            </div>
          </div>
        </header>

        <main
          style={{
            flex: 1,
            padding: "32px 36px",
            width: "100%",
            maxWidth: 1200,
            margin: "0 auto",
            boxSizing: "border-box",
          }}
        >
          {children}
        </main>

        <footer
          style={{
            padding: "14px 36px",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#ffffff",
          }}
        >
          <span style={{ fontSize: 12, color: "#94a3b8" }}>
            © {new Date().getFullYear()} {company?.name || "HR Portal"}. All
            rights reserved.
          </span>
          <span style={{ fontSize: 12, color: "#cbd5e1" }}>
            Employee ID Card System
          </span>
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

function DashIcon({ size = 18, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

function AddIcon({ size = 18, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

function CogIcon({ size = 18, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function UserIcon({ size = 18, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function LogoutIcon({ size = 16, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
