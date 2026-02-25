import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import EmployeeForm from "../components/EmployeeForm";
import toast from "react-hot-toast";

export default function EditEmployeePage() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { company } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const { data } = await api.get(`/employees/${id}`);
        setEmployee(data.employee);
      } catch {
        toast.error("Employee not found");
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      await api.put(`/employees/${id}`, formData);
      toast.success("Employee updated successfully!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <Layout>
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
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
        </div>
      </Layout>
    );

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
            Edit Employee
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
                  fontSize: 26,
                  fontWeight: 800,
                  color: "#0f172a",
                  marginBottom: 6,
                }}
              >
                Edit Employee
              </h1>
              <p style={{ color: "#64748b", fontSize: 15 }}>
                Editing: <strong>{employee?.fullName}</strong> (
                {employee?.employeeId})
              </p>
            </div>
            {employee?.qrCode && (
              <img
                src={employee.qrCode}
                alt="QR Code"
                style={{ width: 80, height: 80, borderRadius: 8 }}
              />
            )}
          </div>

          <EmployeeForm
            initialData={employee}
            departments={company?.departments || []}
            onSubmit={handleSubmit}
            loading={saving}
            isEdit
          />
        </div>
      </div>
    </Layout>
  );
}
