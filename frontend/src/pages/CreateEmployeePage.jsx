import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import EmployeeForm from "../components/EmployeeForm";
import toast from "react-hot-toast";

export default function CreateEmployeePage() {
  const [loading, setLoading] = useState(false);
  const { company } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (formData, credentials) => {
    setLoading(true);
    try {
      const payload = { ...formData };
      if (credentials?.username && credentials?.password) {
        payload.username = credentials.username;
        payload.password = credentials.password;
      }
      await api.post("/employees", payload);
      toast.success("Employee created successfully! 🎉");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create employee");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="fade-in">
        <div
          style={{
            marginBottom: 24,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 14,
            color: "#94a3b8",
          }}
        >
          <Link
            to="/dashboard"
            style={{
              color: "#1a56db",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            Dashboard
          </Link>
          <span>›</span>
          <span style={{ color: "#0f172a", fontWeight: 600 }}>
            Add Employee
          </span>
        </div>

        <div
          style={{
            background: "white",
            borderRadius: 20,
            padding: "40px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
          }}
        >
          <div style={{ marginBottom: 32 }}>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: "#0f172a",
                marginBottom: 6,
              }}
            >
              Add New Employee
            </h1>
            <p style={{ color: "#64748b", fontSize: 15 }}>
              Fill in the employee details for {company?.name}
            </p>
          </div>

          <EmployeeForm
            departments={company?.departments || []}
            onSubmit={handleSubmit}
            loading={loading}
          />
        </div>
      </div>
    </Layout>
  );
}
