import React, { useState, useEffect } from "react";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import toast from "react-hot-toast";

export default function EmployeeDashboard() {
  const { user } = useAuthStore();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [cardSide, setCardSide] = useState("front");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/employees/profile");
        setEmployee(data.employee);
        setEditForm({
          phone: data.employee.phone,
          email: data.employee.email,
          bio: data.employee.bio,
          profilePicture: data.employee.profilePicture,
          emergencyContact: { ...data.employee.emergencyContact },
        });
      } catch {
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch("/employees/profile", editForm);
      setEmployee(data.employee);
      setEditing(false);
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const themeColor = employee?.company?.themeColor || "#1a56db";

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
      <div
        className="fade-in"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 380px",
          gap: 28,
          alignItems: "start",
        }}
      >
        <div>
          <div
            style={{
              background: "white",
              borderRadius: 20,
              overflow: "hidden",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                height: 8,
                background: `linear-gradient(90deg, ${themeColor}, ${themeColor}80)`,
              }}
            />
            <div style={{ padding: 32 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 28,
                }}
              >
                <h2 style={{ fontSize: 22, fontWeight: 800 }}>My Profile</h2>
                <button
                  onClick={() => setEditing(!editing)}
                  style={{
                    padding: "8px 20px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    background: editing ? "#fef2f2" : `${themeColor}15`,
                    color: editing ? "#ef4444" : themeColor,
                    fontWeight: 600,
                    fontSize: 14,
                  }}
                >
                  {editing ? "✕ Cancel" : "✏️ Edit"}
                </button>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 24,
                  alignItems: "center",
                  marginBottom: 32,
                }}
              >
                {employee?.profilePicture ? (
                  <img
                    src={employee.profilePicture}
                    alt={employee.fullName}
                    style={{
                      width: 90,
                      height: 90,
                      borderRadius: 20,
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 90,
                      height: 90,
                      borderRadius: 20,
                      background: `linear-gradient(135deg, ${themeColor}20, ${themeColor}40)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 32,
                      fontWeight: 800,
                      color: themeColor,
                    }}
                  >
                    {employee?.firstName?.[0]}
                    {employee?.lastName?.[0]}
                  </div>
                )}
                <div>
                  <h3
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: "#0f172a",
                      marginBottom: 4,
                    }}
                  >
                    {employee?.fullName}
                  </h3>
                  <p
                    style={{ color: "#64748b", fontSize: 14, marginBottom: 6 }}
                  >
                    {employee?.jobTitle}
                  </p>
                  <span
                    style={{
                      padding: "4px 12px",
                      background: `${themeColor}15`,
                      color: themeColor,
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {employee?.department}
                  </span>
                </div>
              </div>

              {editing ? (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 16 }}
                >
                  <Field
                    label="Phone"
                    value={editForm.phone}
                    onChange={(v) => setEditForm((p) => ({ ...p, phone: v }))}
                  />
                  <Field
                    label="Email"
                    value={editForm.email}
                    onChange={(v) => setEditForm((p) => ({ ...p, email: v }))}
                    type="email"
                  />
                  <div>
                    <label
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#374151",
                        display: "block",
                        marginBottom: 6,
                      }}
                    >
                      Profile Picture
                    </label>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 16 }}
                    >
                      <div style={{ flexShrink: 0, position: "relative" }}>
                        {editForm.profilePicture ? (
                          <img
                            src={editForm.profilePicture}
                            alt="Profile"
                            style={{
                              width: 72,
                              height: 72,
                              borderRadius: 14,
                              objectFit: "cover",
                              border: "2px solid #e2e8f0",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 72,
                              height: 72,
                              borderRadius: 14,
                              background:
                                "linear-gradient(135deg, #dbeafe, #bfdbfe)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 24,
                              fontWeight: 800,
                              color: "#1a56db",
                            }}
                          >
                            {employee?.firstName?.[0]}
                            {employee?.lastName?.[0]}
                          </div>
                        )}
                        {editForm.profilePicture && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditForm((p) => ({ ...p, profilePicture: "" }))
                            }
                            style={{
                              position: "absolute",
                              top: -6,
                              right: -6,
                              width: 20,
                              height: 20,
                              borderRadius: "50%",
                              background: "#ef4444",
                              color: "white",
                              border: "2px solid white",
                              cursor: "pointer",
                              fontSize: 12,
                              fontWeight: 700,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            ×
                          </button>
                        )}
                      </div>
                      <label
                        style={{
                          flex: 1,
                          border: "2px dashed #cbd5e1",
                          borderRadius: 10,
                          padding: "14px",
                          textAlign: "center",
                          cursor: "pointer",
                          background: "#f8faff",
                          display: "block",
                        }}
                      >
                        <div style={{ fontSize: 20, marginBottom: 4 }}>🖼️</div>
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#374151",
                          }}
                        >
                          Click to upload photo
                        </div>
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>
                          JPG, PNG · Max 2MB
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            if (file.size > 2 * 1024 * 1024) {
                              alert("Image must be smaller than 2MB");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              const img = new Image();
                              img.onload = () => {
                                const canvas = document.createElement("canvas");
                                const size = Math.min(img.width, img.height);
                                canvas.width = 400;
                                canvas.height = 400;
                                canvas
                                  .getContext("2d")
                                  .drawImage(
                                    img,
                                    (img.width - size) / 2,
                                    (img.height - size) / 2,
                                    size,
                                    size,
                                    0,
                                    0,
                                    400,
                                    400,
                                  );
                                setEditForm((p) => ({
                                  ...p,
                                  profilePicture: canvas.toDataURL(
                                    "image/jpeg",
                                    0.85,
                                  ),
                                }));
                              };
                              img.src = ev.target.result;
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#374151",
                        display: "block",
                        marginBottom: 6,
                      }}
                    >
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      value={editForm.bio}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, bio: e.target.value }))
                      }
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        border: "2px solid #e2e8f0",
                        borderRadius: 10,
                        fontSize: 14,
                        outline: "none",
                        resize: "vertical",
                      }}
                    />
                  </div>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    style={{
                      padding: "12px",
                      background: "linear-gradient(135deg, #1a56db, #3b82f6)",
                      color: "white",
                      border: "none",
                      borderRadius: 10,
                      fontWeight: 700,
                      cursor: "pointer",
                      fontSize: 15,
                    }}
                  >
                    {saving ? "Saving..." : "✅ Save Changes"}
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 20,
                  }}
                >
                  <InfoItem
                    label="Employee ID"
                    value={employee?.employeeId}
                    mono
                  />
                  <InfoItem label="Department" value={employee?.department} />
                  <InfoItem label="Email" value={employee?.email} />
                  <InfoItem label="Phone" value={employee?.phone} />
                  <InfoItem
                    label="Blood Group"
                    value={employee?.bloodGroup || "—"}
                  />
                  <InfoItem
                    label="Joined"
                    value={
                      employee?.joiningDate
                        ? new Date(employee.joiningDate).toLocaleDateString()
                        : "—"
                    }
                  />
                  {employee?.bio && (
                    <div style={{ gridColumn: "1 / -1" }}>
                      <InfoItem label="Bio" value={employee.bio} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 16,
              color: "#0f172a",
            }}
          >
            Your Digital Card
          </h3>

          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {["front", "back"].map((side) => (
              <button
                key={side}
                onClick={() => setCardSide(side)}
                style={{
                  flex: 1,
                  padding: "8px",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  background: cardSide === side ? themeColor : "#f1f5f9",
                  color: cardSide === side ? "white" : "#475569",
                  fontWeight: 600,
                  fontSize: 13,
                  transition: "all 0.2s",
                }}
              >
                {side === "front" ? "🪪 Front" : "🔲 Back"}
              </button>
            ))}
          </div>

          <MiniCard
            employee={employee}
            side={cardSide}
            themeColor={themeColor}
          />

          {employee?.qrCode && (
            <div
              style={{
                marginTop: 20,
                background: "white",
                borderRadius: 16,
                padding: 20,
                textAlign: "center",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#64748b",
                  marginBottom: 12,
                }}
              >
                Your QR Code
              </p>
              <img
                src={employee.qrCode}
                alt="QR Code"
                style={{ width: 140, height: 140 }}
              />
              <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 8 }}>
                Scan to view your card
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#374151",
          display: "block",
          marginBottom: 6,
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%",
          padding: "10px 14px",
          border: "2px solid #e2e8f0",
          borderRadius: 10,
          fontSize: 14,
          outline: "none",
          background: "#f8faff",
        }}
      />
    </div>
  );
}

function InfoItem({ label, value, mono }) {
  return (
    <div>
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: "#94a3b8",
          textTransform: "uppercase",
          letterSpacing: 0.5,
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 14,
          fontWeight: 600,
          color: "#0f172a",
          fontFamily: mono ? "Space Mono, monospace" : "inherit",
        }}
      >
        {value || "—"}
      </div>
    </div>
  );
}

function MiniCard({ employee, side, themeColor }) {
  if (!employee) return null;

  if (side === "front")
    return (
      <div
        className="card-appear"
        style={{
          background: `linear-gradient(135deg, ${themeColor} 0%, ${themeColor}cc 100%)`,
          borderRadius: 20,
          padding: "28px 24px",
          color: "white",
          boxShadow: `0 8px 32px ${themeColor}50`,
          minHeight: 200,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 24,
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 800, opacity: 0.9 }}>
            {employee.company?.name}
          </div>
          {employee.profilePicture ? (
            <img
              src={employee.profilePicture}
              alt=""
              style={{
                width: 52,
                height: 52,
                borderRadius: 12,
                objectFit: "cover",
                border: "2px solid rgba(255,255,255,0.5)",
              }}
            />
          ) : (
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 12,
                background: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 18,
              }}
            >
              {employee.firstName?.[0]}
              {employee.lastName?.[0]}
            </div>
          )}
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
          {employee.fullName}
        </div>
        <div style={{ opacity: 0.85, fontSize: 13, marginBottom: 12 }}>
          {employee.jobTitle}
        </div>
        <div
          style={{
            fontSize: 11,
            opacity: 0.7,
            fontFamily: "Space Mono, monospace",
            fontWeight: 700,
          }}
        >
          {employee.employeeId}
        </div>
      </div>
    );

  return (
    <div
      className="card-appear"
      style={{
        background: "#0f172a",
        borderRadius: 20,
        padding: "28px 24px",
        color: "white",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        minHeight: 200,
      }}
    >
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, opacity: 0.5, marginBottom: 4 }}>
          BLOOD GROUP
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#ef4444" }}>
          {employee.bloodGroup || "—"}
        </div>
      </div>
      {employee.emergencyContact?.name && (
        <div
          style={{
            marginBottom: 16,
            paddingTop: 16,
            borderTop: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ fontSize: 11, opacity: 0.5, marginBottom: 6 }}>
            EMERGENCY CONTACT
          </div>
          <div style={{ fontWeight: 700 }}>
            {employee.emergencyContact.name}
          </div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>
            {employee.emergencyContact.relation} ·{" "}
            {employee.emergencyContact.phone}
          </div>
        </div>
      )}
      <div
        style={{
          paddingTop: 12,
          borderTop: "1px solid rgba(255,255,255,0.1)",
          fontSize: 11,
          opacity: 0.4,
        }}
      >
        Scan QR code to verify identity
      </div>
    </div>
  );
}
