import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import toast from "react-hot-toast";

// ─── Global styles ────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

  .ad-wrap * { font-family: 'Sora', 'Segoe UI', sans-serif; box-sizing: border-box; }

  @keyframes ad-fadein {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0);    }
  }
  @keyframes ad-shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  @keyframes ad-spin {
    to { transform: rotate(360deg); }
  }

  .ad-card {
    background: #fff;
    border: 1px solid #eef0f3;
    border-radius: 16px;
    box-shadow: 0 1px 6px rgba(0,0,0,0.05);
  }

  .ad-stat-card {
    background: #fff;
    border: 1px solid #eef0f3;
    border-radius: 16px;
    padding: 22px 24px;
    display: flex;
    align-items: center;
    gap: 18px;
    transition: box-shadow 0.18s, transform 0.18s;
    box-shadow: 0 1px 6px rgba(0,0,0,0.05);
  }
  .ad-stat-card:hover {
    box-shadow: 0 6px 20px rgba(0,0,0,0.09);
    transform: translateY(-2px);
  }

  .ad-input {
    width: 100%; padding: 9px 14px;
    border: 1.5px solid #e5e7eb; border-radius: 9px;
    font-size: 13.5px; font-family: inherit; outline: none;
    background: #fafafa; color: #111827;
    transition: border-color 0.18s, box-shadow 0.18s;
  }
  .ad-input:focus {
    border-color: var(--theme);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--theme) 15%, transparent);
    background: #fff;
  }

  .ad-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 16px; border-radius: 8px; border: none;
    font-size: 13px; font-weight: 600; font-family: inherit;
    cursor: pointer; transition: all 0.18s ease; white-space: nowrap;
  }
  .ad-btn-primary {
    background: var(--theme);
    color: #fff;
    box-shadow: 0 2px 10px color-mix(in srgb, var(--theme) 40%, transparent);
  }
  .ad-btn-primary:hover {
    filter: brightness(1.08);
    box-shadow: 0 4px 18px color-mix(in srgb, var(--theme) 50%, transparent);
    transform: translateY(-1px);
  }
  .ad-btn-ghost  { background: #f3f4f6; color: #4b5563; }
  .ad-btn-ghost:hover  { background: #e5e7eb; }
  .ad-btn-danger { background: #fef2f2; color: #ef4444; border: 1px solid #fecaca; }
  .ad-btn-danger:hover { background: #fee2e2; }
  .ad-btn-outline {
    background: #fff; color: var(--theme);
    border: 1.5px solid color-mix(in srgb, var(--theme) 30%, transparent);
  }
  .ad-btn-outline:hover {
    background: color-mix(in srgb, var(--theme) 6%, transparent);
  }

  /* Employee row */
  .ad-emp-row {
    display: grid;
    grid-template-columns: 2.6fr 1.6fr 1.4fr 1fr 120px;
    align-items: center;
    gap: 12px;
    padding: 14px 20px;
    border-bottom: 1px solid #f3f4f6;
    transition: background 0.15s;
  }
  .ad-emp-row:last-child  { border-bottom: none; }
  .ad-emp-row:hover       { background: #fafafa; }
  .ad-emp-row.header      { background: #f8f9fb; border-bottom: 1.5px solid #eef0f3; border-radius: 12px 12px 0 0; }
  .ad-emp-row.header *    { font-size: 11px; font-weight: 700; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.07em; }

  .ad-skeleton {
    border-radius: 10px;
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 600px 100%;
    animation: ad-shimmer 1.4s infinite linear;
  }

  .ad-badge {
    display: inline-block;
    padding: 3px 10px; border-radius: 999px;
    font-size: 11px; font-weight: 700;
  }

  .ad-page-btn {
    width: 34px; height: 34px; border-radius: 8px; border: 1.5px solid #e5e7eb;
    background: #fff; color: #6b7280; font-weight: 600; font-size: 13px;
    cursor: pointer; transition: all 0.15s; display: flex; align-items: center; justify-content: center;
    font-family: inherit;
  }
  .ad-page-btn:hover    { border-color: var(--theme); color: var(--theme); }
  .ad-page-btn.active   { background: var(--theme); border-color: var(--theme); color: #fff; box-shadow: 0 2px 8px color-mix(in srgb, var(--theme) 40%, transparent); }
  .ad-page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export default function AdminDashboard() {
  const { company } = useAuthStore();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  const themeColor = company?.themeColor || "#1a56db";
  const totalPages = Math.ceil(total / 12);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (dept) params.department = dept;
      const { data } = await api.get("/employees", { params });
      setEmployees(data.employees);
      setTotal(data.total);
    } catch {
      toast.error("Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, dept, page]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Deactivate ${name}?`)) return;
    try {
      await api.delete(`/employees/${id}`);
      toast.success(`${name} deactivated`);
      fetchEmployees();
    } catch {
      toast.error("Failed to deactivate");
    }
  };

  const stats = [
    {
      label: "Total Employees",
      value: total,
      icon: <PeopleIcon />,
      accent: themeColor,
    },
    {
      label: "Departments",
      value: company?.departments?.length || 0,
      icon: <OrgIcon />,
      accent: "#10b981",
    },
    {
      label: "Active Records",
      value: total,
      icon: <CheckIcon />,
      accent: "#f59e0b",
    },
  ];

  return (
    <Layout>
      <div className="ad-wrap" style={{ "--theme": themeColor }}>
        <style>{STYLES}</style>

        {/* ── Header ──────────────────────────────────────────────── */}
        <div
          style={{ marginBottom: 28, animation: "ad-fadein 0.25s ease-out" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 4,
                }}
              >
                <div
                  style={{
                    width: 4,
                    height: 28,
                    borderRadius: 4,
                    background: `linear-gradient(180deg, ${themeColor}, ${themeColor}80)`,
                  }}
                />
                <h1
                  style={{
                    fontSize: 26,
                    fontWeight: 800,
                    color: "#0f172a",
                    margin: 0,
                    letterSpacing: "-0.02em",
                  }}
                >
                  Employee Dashboard
                </h1>
              </div>
              <p
                style={{
                  color: "#6b7280",
                  fontSize: 14,
                  margin: 0,
                  paddingLeft: 14,
                }}
              >
                {company?.name}
              </p>
            </div>
            <Link
              to="/employees/new"
              className="ad-btn ad-btn-primary"
              style={{
                padding: "10px 20px",
                fontSize: 14,
                borderRadius: 10,
                textDecoration: "none",
              }}
            >
              <PlusIcon /> Add Employee
            </Link>
          </div>
        </div>

        {/* ── Stat cards ──────────────────────────────────────────── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
            marginBottom: 24,
          }}
        >
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="ad-stat-card"
              style={{
                animationDelay: `${i * 0.06}s`,
                animation: "ad-fadein 0.3s ease-out both",
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 13,
                  flexShrink: 0,
                  background: `color-mix(in srgb, ${s.accent} 12%, #fff)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {React.cloneElement(s.icon, { color: s.accent, size: 22 })}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 800,
                    color: "#0f172a",
                    lineHeight: 1,
                    letterSpacing: "-0.03em",
                  }}
                >
                  {s.value}
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: "#6b7280",
                    fontWeight: 500,
                    marginTop: 3,
                  }}
                >
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search / filter bar ──────────────────────────────────── */}
        <div
          className="ad-card"
          style={{
            padding: "14px 20px",
            marginBottom: 20,
            display: "flex",
            gap: 12,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          {/* Search */}
          <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
            <span
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
              }}
            >
              <SearchIcon size={15} color="#9ca3af" />
            </span>
            <input
              type="text"
              className="ad-input"
              value={search}
              style={{ paddingLeft: 36 }}
              placeholder="Search by name, ID or email…"
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          {/* Dept filter */}
          <select
            className="ad-input"
            value={dept}
            style={{ width: "auto", minWidth: 160 }}
            onChange={(e) => {
              setDept(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Departments</option>
            {company?.departments?.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {/* Active filter indicator */}
          {(search || dept) && (
            <button
              className="ad-btn ad-btn-ghost"
              style={{ fontSize: 12 }}
              onClick={() => {
                setSearch("");
                setDept("");
                setPage(1);
              }}
            >
              <CloseIcon size={12} /> Clear
            </button>
          )}
        </div>

        {/* ── Employee list ────────────────────────────────────────── */}
        <div
          className="ad-card"
          style={{
            overflow: "hidden",
            animation: "ad-fadein 0.3s ease-out 0.1s both",
          }}
        >
          {/* Table header */}
          <div className="ad-emp-row header">
            <span>Employee</span>
            <span>Department</span>
            <span>Employee ID</span>
            <span>Status</span>
            <span style={{ textAlign: "right" }}>Actions</span>
          </div>

          {loading ? (
            <div
              style={{
                padding: "12px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="ad-skeleton"
                  style={{
                    height: 52,
                    borderRadius: 10,
                    animationDelay: `${i * 0.07}s`,
                  }}
                />
              ))}
            </div>
          ) : employees.length === 0 ? (
            <div style={{ textAlign: "center", padding: "64px 20px" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "#f3f4f6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                }}
              >
                <PeopleIcon size={26} color="#d1d5db" />
              </div>
              <p
                style={{
                  fontWeight: 700,
                  color: "#374151",
                  fontSize: 15,
                  margin: "0 0 6px",
                }}
              >
                No employees found
              </p>
              <p style={{ color: "#9ca3af", fontSize: 13, margin: 0 }}>
                Try adjusting your search or filters
              </p>
            </div>
          ) : (
            employees.map((emp, i) => (
              <EmployeeRow
                key={emp._id}
                employee={emp}
                themeColor={themeColor}
                index={i}
                onEdit={() => navigate(`/employees/${emp._id}/edit`)}
                onDelete={() => handleDelete(emp._id, emp.fullName)}
                companySlug={company?.slug}
              />
            ))
          )}
        </div>

        {/* ── Pagination ───────────────────────────────────────────── */}
        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 20,
            }}
          >
            <span style={{ fontSize: 13, color: "#6b7280" }}>
              Page {page} of {totalPages} · {total} results
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                className="ad-page-btn"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronIcon dir="left" size={14} />
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  className={`ad-page-btn${page === i + 1 ? " active" : ""}`}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="ad-page-btn"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronIcon dir="right" size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

// ─── Employee row ─────────────────────────────────────────────────────────────
function EmployeeRow({
  employee,
  themeColor,
  onEdit,
  onDelete,
  companySlug,
  index,
}) {
  const cardUrl = `/${companySlug}/${employee.employeeId}`;

  return (
    <div
      className="ad-emp-row"
      style={{ animation: `ad-fadein 0.25s ease-out ${index * 0.04}s both` }}
    >
      {/* Avatar + name */}
      <div
        style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}
      >
        {employee.profilePicture ? (
          <img
            src={employee.profilePicture}
            alt={employee.fullName}
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              objectFit: "cover",
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              flexShrink: 0,
              background: `color-mix(in srgb, ${themeColor} 14%, #fff)`,
              border: `1px solid color-mix(in srgb, ${themeColor} 20%, transparent)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 700,
              color: themeColor,
            }}
          >
            {employee.firstName?.[0]}
            {employee.lastName?.[0]}
          </div>
        )}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: 14,
              color: "#111827",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {employee.fullName}
          </div>
          <div
            style={{
              fontSize: 12,
              color: "#6b7280",
              marginTop: 1,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {employee.jobTitle}
          </div>
        </div>
      </div>

      {/* Department */}
      <div>
        <span
          className="ad-badge"
          style={{
            background: `color-mix(in srgb, ${themeColor} 10%, #fff)`,
            color: themeColor,
          }}
        >
          {employee.department || "—"}
        </span>
      </div>

      {/* Employee ID */}
      <div
        style={{
          fontSize: 12.5,
          color: "#374151",
          fontFamily: "'Courier New', monospace",
          fontWeight: 600,
          letterSpacing: "0.02em",
        }}
      >
        {employee.employeeId}
      </div>

      {/* Status */}
      <div>
        <span
          className="ad-badge"
          style={{ background: "#f0fdf4", color: "#15803d" }}
        >
          Active
        </span>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
        <button
          className="ad-btn ad-btn-ghost"
          style={{ padding: "6px 12px", fontSize: 12 }}
          onClick={onEdit}
          title="Edit employee"
        >
          <EditIcon size={13} /> Edit
        </button>
        <a
          href={cardUrl}
          target="_blank"
          rel="noreferrer"
          className="ad-btn ad-btn-outline"
          style={{ padding: "6px 12px", fontSize: 12, textDecoration: "none" }}
          title="View ID card"
        >
          <CardIcon size={13} /> Card
        </a>
        <button
          className="ad-btn ad-btn-danger"
          style={{ padding: "6px 10px", fontSize: 12 }}
          onClick={onDelete}
          title="Deactivate employee"
        >
          <TrashIcon size={13} />
        </button>
      </div>
    </div>
  );
}

const iconBase = (size, color, children) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color || "currentColor"}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0 }}
  >
    {children}
  </svg>
);

const PeopleIcon = ({ size = 18, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>,
  );

const OrgIcon = ({ size = 18, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <rect x="2" y="7" width="6" height="14" rx="1" />
      <rect x="9" y="2" width="6" height="19" rx="1" />
      <rect x="16" y="11" width="6" height="10" rx="1" />
    </>,
  );

const CheckIcon = ({ size = 18, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </>,
  );

const PlusIcon = ({ size = 16, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>,
  );

const SearchIcon = ({ size = 16, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </>,
  );

const CloseIcon = ({ size = 16, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>,
  );

const EditIcon = ({ size = 14, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </>,
  );

const CardIcon = ({ size = 14, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </>,
  );

const TrashIcon = ({ size = 14, color = "currentColor" }) =>
  iconBase(
    size,
    color,
    <>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </>,
  );

const ChevronIcon = ({ size = 14, color = "currentColor", dir = "right" }) =>
  iconBase(
    size,
    color,
    dir === "left" ? (
      <polyline points="15 18 9 12 15 6" />
    ) : (
      <polyline points="9 6 15 12 9 18" />
    ),
  );
