import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import toast from "react-hot-toast";
import {
  MdPeople,
  MdAccountTree,
  MdCheckCircle,
  MdAdd,
  MdSearch,
  MdClose,
  MdEdit,
  MdCreditCard,
  MdDelete,
  MdChevronLeft,
  MdChevronRight,
} from "react-icons/md";

// ─── Minimal styles — only what Bootstrap cannot provide ─────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

  .ad-wrap * { font-family: 'Sora', 'Segoe UI', sans-serif; }

  @keyframes ad-fadein  { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes ad-shimmer { 0% { background-position:-600px 0; } 100% { background-position:600px 0; } }

  .ad-fadein { animation: ad-fadein 0.25s ease-out both; }

  /* Stat card hover — Bootstrap has no translateY hover */
  .ad-stat-card { transition: box-shadow 0.18s, transform 0.18s; }
  .ad-stat-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.09) !important; transform: translateY(-2px); }

  /* Skeleton shimmer */
  .ad-skeleton {
    border-radius: 10px;
    background: linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);
    background-size: 600px 100%;
    animation: ad-shimmer 1.4s infinite linear;
  }

  /* Table row grid — Bootstrap's table is not suitable for this custom layout */
  .ad-emp-row {
    display: grid;
    grid-template-columns: 2.6fr 1.6fr 1.4fr 1fr 130px;
    align-items: center;
    gap: 12px;
    padding: 14px 20px;
    border-bottom: 1px solid #f3f4f6;
    transition: background 0.15s;
  }
  .ad-emp-row:last-child { border-bottom: none; }
  .ad-emp-row:hover { background: #fafafa; }
  .ad-emp-row.header {
    background: #f8f9fb;
    border-bottom: 1.5px solid #eef0f3;
    border-radius: 12px 12px 0 0;
  }
  .ad-emp-row.header span {
    font-size: 11px; font-weight: 700; color: #9ca3af;
    text-transform: uppercase; letter-spacing: 0.07em;
  }

  /* Theme-colored focus ring on inputs */
  .ad-input:focus {
    border-color: var(--theme) !important;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--theme) 15%, transparent) !important;
    outline: none;
    background: #fff !important;
  }

  /* Theme-colored primary button */
  .ad-btn-primary {
    background: var(--theme) !important;
    border-color: var(--theme) !important;
    color: #fff !important;
  }
  .ad-btn-primary:hover {
    filter: brightness(1.08);
    transform: translateY(-1px);
  }

  /* Outline button uses theme color */
  .ad-btn-outline {
    color: var(--theme) !important;
    border-color: var(--theme) !important;
  }
  .ad-btn-outline:hover { background: color-mix(in srgb, var(--theme) 6%, transparent) !important; }

  /* Active pagination button */
  .ad-page-btn-active {
    background: var(--theme) !important;
    border-color: var(--theme) !important;
    color: #fff !important;
  }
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
      Icon: MdPeople,
      accent: themeColor,
    },
    {
      label: "Departments",
      value: company?.departments?.length || 0,
      Icon: MdAccountTree,
      accent: "#10b981",
    },
    {
      label: "Active Records",
      value: total,
      Icon: MdCheckCircle,
      accent: "#f59e0b",
    },
  ];

  return (
    <Layout>
      <div className="ad-wrap" style={{ "--theme": themeColor }}>
        <style>{STYLES}</style>

        {/* ── Page header ── */}
        <div className="d-flex justify-content-between align-items-start mb-4 ad-fadein">
          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded flex-shrink-0"
              style={{
                width: 4,
                height: 28,
                background: `linear-gradient(180deg, ${themeColor}, ${themeColor}80)`,
              }}
            />
            <div>
              <h1
                className="fw-bold mb-0"
                style={{
                  fontSize: 26,
                  color: "#0f172a",
                  letterSpacing: "-0.02em",
                }}
              >
                Employee Dashboard
              </h1>
              <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                {company?.name}
              </p>
            </div>
          </div>
          <Link
            to="/employees/new"
            className="btn ad-btn-primary d-flex align-items-center gap-2 fw-semibold text-decoration-none"
            style={{ padding: "10px 20px", fontSize: 14, borderRadius: 10 }}
          >
            <MdAdd size={18} /> Add Employee
          </Link>
        </div>

        {/* ── Stat cards ── */}
        <div className="row g-3 mb-4">
          {stats.map((s, i) => (
            <div key={s.label} className="col-md-4">
              <div
                className="ad-stat-card bg-white rounded-3 border p-4 d-flex align-items-center gap-3 ad-fadein"
                style={{
                  animationDelay: `${i * 0.06}s`,
                  boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
                }}
              >
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{
                    width: 48,
                    height: 48,
                    background: `color-mix(in srgb, ${s.accent} 12%, #fff)`,
                  }}
                >
                  <s.Icon size={22} style={{ color: s.accent }} />
                </div>
                <div>
                  <div
                    className="fw-bold"
                    style={{
                      fontSize: 30,
                      color: "#0f172a",
                      lineHeight: 1,
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {s.value}
                  </div>
                  <div
                    className="text-muted fw-medium"
                    style={{ fontSize: 12.5, marginTop: 3 }}
                  >
                    {s.label}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search / filter bar ── */}
        <div
          className="bg-white border rounded-3 p-3 mb-3 d-flex align-items-center flex-wrap gap-2"
          style={{ boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}
        >
          <div
            className="position-relative flex-grow-1"
            style={{ minWidth: 200 }}
          >
            <MdSearch
              size={15}
              className="position-absolute text-muted"
              style={{ left: 12, top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              type="text"
              className="form-control ad-input"
              value={search}
              style={{
                paddingLeft: 36,
                background: "#fafafa",
                border: "1.5px solid #e5e7eb",
                borderRadius: 9,
                fontSize: 13.5,
              }}
              placeholder="Search by name, ID or email…"
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className="form-select ad-input"
            value={dept}
            style={{
              width: "auto",
              minWidth: 160,
              background: "#fafafa",
              border: "1.5px solid #e5e7eb",
              borderRadius: 9,
              fontSize: 13.5,
            }}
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
          {(search || dept) && (
            <button
              className="btn btn-light btn-sm d-flex align-items-center gap-1 fw-semibold"
              style={{ fontSize: 12 }}
              onClick={() => {
                setSearch("");
                setDept("");
                setPage(1);
              }}
            >
              <MdClose size={13} /> Clear
            </button>
          )}
        </div>

        {/* ── Employee list ── */}
        <div
          className="bg-white border rounded-3 overflow-hidden ad-fadein"
          style={{
            boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
            animationDelay: "0.1s",
          }}
        >
          {/* Header row */}
          <div className="ad-emp-row header">
            <span>Employee</span>
            <span>Department</span>
            <span>Employee ID</span>
            <span>Status</span>
            <span style={{ textAlign: "right" }}>Actions</span>
          </div>

          {loading ? (
            <div className="p-3 d-flex flex-column gap-2">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="ad-skeleton"
                  style={{ height: 52, animationDelay: `${i * 0.07}s` }}
                />
              ))}
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-5">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 mx-auto mb-3"
                style={{ width: 56, height: 56, background: "#f3f4f6" }}
              >
                <MdPeople size={26} style={{ color: "#d1d5db" }} />
              </div>
              <p
                className="fw-bold mb-1"
                style={{ color: "#374151", fontSize: 15 }}
              >
                No employees found
              </p>
              <p className="text-muted mb-0" style={{ fontSize: 13 }}>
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

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="text-muted" style={{ fontSize: 13 }}>
              Page {page} of {totalPages} · {total} results
            </span>
            <div className="d-flex gap-1">
              <button
                className="btn btn-sm btn-outline-secondary d-flex align-items-center justify-content-center"
                style={{ width: 34, height: 34, padding: 0, borderRadius: 8 }}
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <MdChevronLeft size={18} />
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  className={`btn btn-sm d-flex align-items-center justify-content-center fw-semibold ${page === i + 1 ? "ad-page-btn-active" : "btn-outline-secondary"}`}
                  style={{
                    width: 34,
                    height: 34,
                    padding: 0,
                    borderRadius: 8,
                    fontSize: 13,
                  }}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="btn btn-sm btn-outline-secondary d-flex align-items-center justify-content-center"
                style={{ width: 34, height: 34, padding: 0, borderRadius: 8 }}
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <MdChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

// ─── Employee Row ─────────────────────────────────────────────────────────────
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
      className="ad-emp-row ad-fadein"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      {/* Avatar + name */}
      <div className="d-flex align-items-center gap-2 overflow-hidden">
        {employee.profilePicture ? (
          <img
            src={employee.profilePicture}
            alt={employee.fullName}
            className="flex-shrink-0 rounded-2"
            style={{ width: 40, height: 40, objectFit: "cover" }}
          />
        ) : (
          <div
            className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0 fw-bold"
            style={{
              width: 40,
              height: 40,
              fontSize: 14,
              color: themeColor,
              background: `color-mix(in srgb, ${themeColor} 14%, #fff)`,
              border: `1px solid color-mix(in srgb, ${themeColor} 20%, transparent)`,
            }}
          >
            {employee.firstName?.[0]}
            {employee.lastName?.[0]}
          </div>
        )}
        <div className="overflow-hidden">
          <div
            className="fw-bold text-truncate"
            style={{ fontSize: 14, color: "#111827" }}
          >
            {employee.fullName}
          </div>
          <div className="text-muted text-truncate" style={{ fontSize: 12 }}>
            {employee.jobTitle}
          </div>
        </div>
      </div>

      {/* Department */}
      <div>
        <span
          className="badge rounded-pill fw-bold"
          style={{
            fontSize: 11,
            padding: "3px 10px",
            background: `color-mix(in srgb, ${themeColor} 10%, #fff)`,
            color: themeColor,
          }}
        >
          {employee.department || "—"}
        </span>
      </div>

      {/* Employee ID */}
      <div
        className="fw-semibold"
        style={{
          fontSize: 12.5,
          color: "#374151",
          fontFamily: "'Courier New', monospace",
          letterSpacing: "0.02em",
        }}
      >
        {employee.employeeId}
      </div>

      {/* Status */}
      <div>
        <span
          className="badge rounded-pill fw-bold"
          style={{
            fontSize: 11,
            padding: "3px 10px",
            background: "#f0fdf4",
            color: "#15803d",
          }}
        >
          Active
        </span>
      </div>

      {/* Actions */}
      <div className="d-flex gap-1 justify-content-end">
        <button
          className="btn btn-sm btn-light d-flex align-items-center gap-1 fw-semibold"
          style={{ fontSize: 12, padding: "5px 10px" }}
          onClick={onEdit}
          title="Edit employee"
        >
          <MdEdit size={13} /> Edit
        </button>
        <a
          href={cardUrl}
          target="_blank"
          rel="noreferrer"
          className="btn btn-sm ad-btn-outline d-flex align-items-center gap-1 fw-semibold text-decoration-none"
          style={{ fontSize: 12, padding: "5px 10px", border: "1.5px solid" }}
          title="View ID card"
        >
          <MdCreditCard size={13} /> Card
        </a>
        <button
          className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center"
          style={{ fontSize: 12, padding: "5px 8px" }}
          onClick={onDelete}
          title="Deactivate employee"
        >
          <MdDelete size={13} />
        </button>
      </div>
    </div>
  );
}
