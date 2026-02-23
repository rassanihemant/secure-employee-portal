import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import toast from "react-hot-toast";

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

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (dept) params.department = dept;
      const { data } = await api.get("/employees", { params });
      setEmployees(data.employees);
      setTotal(data.total);
    } catch (err) {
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
    { label: "Total Employees", value: total, icon: "👥", color: themeColor },
    {
      label: "Departments",
      value: company?.departments?.length || 0,
      icon: "🏢",
      color: "#10b981",
    },
    // { label: 'Active Today', value: total, icon: '✅', color: '#f59e0b' },
  ];

  return (
    <Layout>
      <div className="fade-in">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 32,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "#0f172a",
                marginBottom: 6,
              }}
            >
              Employee Dashboard
            </h1>
            <p style={{ color: "#64748b", fontSize: 15 }}>
              Manage {company?.name} employees
            </p>
          </div>
          <Link
            to="/employees/new"
            style={{
              padding: "12px 24px",
              background: `linear-gradient(135deg, ${themeColor}, ${themeColor}cc)`,
              color: "white",
              borderRadius: 12,
              fontWeight: 700,
              fontSize: 14,
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: 8,
              boxShadow: `0 4px 16px ${themeColor}40`,
            }}
          >
            ➕ Add Employee
          </Link>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 20,
            marginBottom: 32,
          }}
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              style={{
                background: "white",
                borderRadius: 16,
                padding: "24px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                border: "1px solid #f1f5f9",
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  background: `${stat.color}15`,
                  borderRadius: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 24,
                }}
              >
                {stat.icon}
              </div>
              <div>
                <div
                  style={{ fontSize: 28, fontWeight: 800, color: "#0f172a" }}
                >
                  {stat.value}
                </div>
                <div
                  style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}
                >
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            background: "white",
            borderRadius: 16,
            padding: 20,
            marginBottom: 24,
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            display: "flex",
            gap: 16,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 16,
              }}
            >
              🔍
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, ID, or email..."
              style={{
                width: "100%",
                padding: "10px 14px 10px 42px",
                border: "2px solid #e2e8f0",
                borderRadius: 10,
                fontSize: 14,
                outline: "none",
                background: "#f8faff",
              }}
            />
          </div>
          <select
            value={dept}
            onChange={(e) => {
              setDept(e.target.value);
              setPage(1);
            }}
            style={{
              padding: "10px 16px",
              border: "2px solid #e2e8f0",
              borderRadius: 10,
              fontSize: 14,
              background: "#f8faff",
              cursor: "pointer",
              outline: "none",
              minWidth: 160,
            }}
          >
            <option value="">All Departments</option>
            {company?.departments?.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                style={{
                  background: "white",
                  borderRadius: 16,
                  padding: 24,
                  height: 180,
                }}
                className="skeleton"
              />
            ))}
          </div>
        ) : employees.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px 20px",
              color: "#94a3b8",
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
            <p style={{ fontSize: 18, fontWeight: 600, color: "#64748b" }}>
              No employees found
            </p>
            <p style={{ marginTop: 8 }}>
              Try adjusting your search or add new employees
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
              gap: 20,
            }}
          >
            {employees.map((emp) => (
              <EmployeeCard
                key={emp._id}
                employee={emp}
                themeColor={themeColor}
                onEdit={() => navigate(`/employees/${emp._id}/edit`)}
                onDelete={() => handleDelete(emp._id, emp.fullName)}
                companySlug={company?.slug}
              />
            ))}
          </div>
        )}

        {total > 12 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 8,
              marginTop: 32,
            }}
          >
            {[...Array(Math.ceil(total / 12))].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: "none",
                  background: page === i + 1 ? themeColor : "white",
                  color: page === i + 1 ? "white" : "#475569",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function EmployeeCard({ employee, themeColor, onEdit, onDelete, companySlug }) {
  const cardUrl = `/${companySlug}/hr/${employee.employeeId}`;

  return (
    <div
      style={{
        background: "white",
        borderRadius: 16,
        padding: "20px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        border: "1px solid #f1f5f9",
        transition: "all 0.2s",
        overflow: "hidden",
        position: "relative",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)")
      }
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${themeColor}, ${themeColor}80)`,
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 14,
          marginBottom: 16,
        }}
      >
        {employee.profilePicture ? (
          <img
            src={employee.profilePicture}
            alt={employee.fullName}
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              objectFit: "cover",
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              flexShrink: 0,
              background: `linear-gradient(135deg, ${themeColor}20, ${themeColor}40)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 700,
              color: themeColor,
            }}
          >
            {employee.firstName[0]}
            {employee.lastName[0]}
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: 16,
              color: "#0f172a",
              marginBottom: 3,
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
              color: "#64748b",
              fontWeight: 500,
              marginBottom: 4,
            }}
          >
            {employee.jobTitle}
          </div>
          <span
            style={{
              display: "inline-block",
              padding: "2px 10px",
              background: `${themeColor}15`,
              color: themeColor,
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            {employee.department}
          </span>
        </div>
      </div>

      <div
        style={{
          fontSize: 12,
          color: "#94a3b8",
          marginBottom: 16,
          fontFamily: "Space Mono, monospace",
          fontWeight: 700,
        }}
      >
        ID: {employee.employeeId}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={onEdit}
          style={{
            flex: 1,
            padding: "8px",
            background: "#f8faff",
            border: "1px solid #e2e8f0",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            color: "#475569",
            cursor: "pointer",
          }}
        >
          ✏️ Edit
        </button>
        <a
          href={cardUrl}
          target="_blank"
          rel="noreferrer"
          style={{
            flex: 1,
            padding: "8px",
            background: `${themeColor}10`,
            border: `1px solid ${themeColor}30`,
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            color: themeColor,
            cursor: "pointer",
            textAlign: "center",
            textDecoration: "none",
          }}
        >
          🪪 Card
        </a>
        <button
          onClick={onDelete}
          style={{
            padding: "8px 12px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 8,
            fontSize: 13,
            cursor: "pointer",
            color: "#ef4444",
          }}
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
