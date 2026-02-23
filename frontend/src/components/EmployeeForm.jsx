import React, { useState, useRef, useCallback } from "react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

function ProfilePictureUploader({ value, onChange, firstName, lastName }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const initials =
    `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "?";

  const processFile = (file) => {
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (JPG, PNG, WebP)");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("Image must be smaller than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      // Resize to max 400x400 using canvas
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX = 400;
        let { width, height } = img;

        // Crop to square from center
        const size = Math.min(width, height);
        const sx = (width - size) / 2;
        const sy = (height - size) / 2;

        canvas.width = MAX;
        canvas.height = MAX;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, sx, sy, size, size, 0, 0, MAX, MAX);

        const base64 = canvas.toDataURL("image/jpeg", 0.85);
        onChange(base64);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [firstName, lastName],
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };
  const handleDragLeave = () => setDragging(false);
  const handleFileInput = (e) => {
    if (e.target.files[0]) processFile(e.target.files[0]);
  };

  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 24 }}>
      {/* Preview circle */}
      <div style={{ flexShrink: 0, position: "relative" }}>
        {value ? (
          <img
            src={value}
            alt="Profile"
            style={{
              width: 100,
              height: 100,
              borderRadius: 20,
              objectFit: "cover",
              border: "3px solid #e2e8f0",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          />
        ) : (
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: 20,
              background: "linear-gradient(135deg, #dbeafe, #bfdbfe)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 800,
              color: "#1a56db",
              border: "3px dashed #93c5fd",
            }}
          >
            {initials}
          </div>
        )}

        {/* Remove button */}
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              inputRef.current.value = "";
            }}
            style={{
              position: "absolute",
              top: -8,
              right: -8,
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: "#ef4444",
              color: "white",
              border: "2px solid white",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 700,
              lineHeight: 1,
              boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
            }}
            title="Remove photo"
          >
            ×
          </button>
        )}
      </div>

      {/* Drop zone */}
      <div style={{ flex: 1 }}>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current.click()}
          style={{
            border: `2px dashed ${dragging ? "#1a56db" : error ? "#ef4444" : "#cbd5e1"}`,
            borderRadius: 12,
            padding: "20px 16px",
            textAlign: "center",
            cursor: "pointer",
            background: dragging ? "#eff6ff" : error ? "#fef2f2" : "#f8faff",
            transition: "all 0.2s",
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 8 }}>
            {dragging ? "📂" : "🖼️"}
          </div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#374151",
              marginBottom: 4,
            }}
          >
            {value
              ? "Click or drag to replace photo"
              : "Click or drag photo here"}
          </div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            JPG, PNG, WebP · Max 2MB · Auto-cropped to square
          </div>
        </div>

        {error && (
          <div
            style={{
              marginTop: 8,
              padding: "8px 12px",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: 8,
              fontSize: 12,
              color: "#b91c1c",
              fontWeight: 600,
            }}
          >
            ⚠️ {error}
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileInput}
          style={{ display: "none" }}
        />
      </div>
    </div>
  );
}

function DependentsManager({ dependents = [], onChange }) {
  const RELATIONS = [
    "Spouse",
    "Son",
    "Daughter",
    "Father",
    "Mother",
    "Brother",
    "Sister",
    "Other",
  ];

  const empty = { name: "", relation: "", dob: "", cnic: "" };
  const [adding, setAdding] = useState(false);
  const [newDep, setNewDep] = useState(empty);
  const [editIndex, setEditIndex] = useState(null);
  const [editDep, setEditDep] = useState(empty);

  const inputStyle = {
    width: "100%",
    padding: "9px 12px",
    border: "2px solid #e2e8f0",
    borderRadius: 9,
    fontSize: 13,
    outline: "none",
    background: "#f8faff",
    color: "#0f172a",
  };
  const labelStyle = { fontSize: 12, fontWeight: 600, color: "#374151" };
  const fieldStyle = { display: "flex", flexDirection: "column", gap: 5 };
  const grid4 = {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr 1fr 1.5fr",
    gap: 12,
    alignItems: "end",
  };

  const addDependent = () => {
    if (!newDep.name.trim()) return;
    onChange([...dependents, { ...newDep }]);
    setNewDep(empty);
    setAdding(false);
  };

  const removeDependent = (index) => {
    onChange(dependents.filter((_, i) => i !== index));
  };

  const startEdit = (index) => {
    setEditIndex(index);
    setEditDep({ ...dependents[index] });
  };

  const saveEdit = () => {
    const updated = [...dependents];
    updated[editIndex] = { ...editDep };
    onChange(updated);
    setEditIndex(null);
    setEditDep(empty);
  };

  const cancelEdit = () => {
    setEditIndex(null);
    setEditDep(empty);
  };

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <div>
          <p style={{ fontSize: 14, color: "#64748b" }}>
            Add family members / dependents of this employee.
          </p>
        </div>
        {!adding && (
          <button
            type="button"
            onClick={() => {
              setAdding(true);
              setEditIndex(null);
            }}
            style={{
              padding: "9px 18px",
              background: "#1a56db",
              color: "white",
              border: "none",
              borderRadius: 9,
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              boxShadow: "0 2px 8px rgba(26,86,219,0.3)",
              flexShrink: 0,
            }}
          >
            + Add Dependent
          </button>
        )}
      </div>

      {/* Existing dependents list */}
      {dependents.length === 0 && !adding && (
        <div
          style={{
            textAlign: "center",
            padding: "40px 20px",
            background: "#f8faff",
            borderRadius: 14,
            border: "2px dashed #e2e8f0",
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 10 }}>👨‍👩‍👧‍👦</div>
          <p style={{ fontWeight: 700, color: "#64748b", marginBottom: 4 }}>
            No dependents added yet
          </p>
          <p style={{ fontSize: 13, color: "#94a3b8" }}>
            Click "Add Dependent" to add family members
          </p>
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          marginBottom: adding ? 16 : 0,
        }}
      >
        {dependents.map((dep, index) => (
          <div key={index}>
            {/* Edit mode for this row */}
            {editIndex === index ? (
              <div
                style={{
                  background: "#f0f7ff",
                  border: "2px solid #1a56db",
                  borderRadius: 14,
                  padding: 18,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#1a56db",
                    marginBottom: 14,
                  }}
                >
                  ✏️ Editing Dependent #{index + 1}
                </div>
                <div style={grid4}>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Full Name *</label>
                    <input
                      style={inputStyle}
                      value={editDep.name}
                      onChange={(e) =>
                        setEditDep((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="Full name"
                    />
                  </div>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Relation</label>
                    <select
                      style={inputStyle}
                      value={editDep.relation}
                      onChange={(e) =>
                        setEditDep((p) => ({ ...p, relation: e.target.value }))
                      }
                    >
                      <option value="">Select</option>
                      {RELATIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Date of Birth</label>
                    <input
                      type="date"
                      style={inputStyle}
                      value={editDep.dob?.split?.("T")?.[0] || ""}
                      onChange={(e) =>
                        setEditDep((p) => ({ ...p, dob: e.target.value }))
                      }
                    />
                  </div>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>CNIC</label>
                    <input
                      style={inputStyle}
                      value={editDep.cnic}
                      onChange={(e) =>
                        setEditDep((p) => ({ ...p, cnic: e.target.value }))
                      }
                      placeholder="XXXXX-XXXXXXX-X"
                    />
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 14,
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    type="button"
                    onClick={cancelEdit}
                    style={{
                      padding: "8px 16px",
                      background: "#f1f5f9",
                      border: "none",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: 13,
                      color: "#475569",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveEdit}
                    style={{
                      padding: "8px 18px",
                      background: "#1a56db",
                      color: "white",
                      border: "none",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontWeight: 700,
                      fontSize: 13,
                    }}
                  >
                    ✅ Save Changes
                  </button>
                </div>
              </div>
            ) : (
              /* View mode for this row */
              <div
                style={{
                  background: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  transition: "box-shadow 0.2s",
                }}
              >
                {/* Avatar */}
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    flexShrink: 0,
                    background: "linear-gradient(135deg, #dbeafe, #bfdbfe)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                  }}
                >
                  {dep.relation === "Spouse"
                    ? "💑"
                    : dep.relation === "Son"
                      ? "👦"
                      : dep.relation === "Daughter"
                        ? "👧"
                        : dep.relation === "Father"
                          ? "👨"
                          : dep.relation === "Mother"
                            ? "👩"
                            : "👤"}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 15,
                      color: "#0f172a",
                      marginBottom: 3,
                    }}
                  >
                    {dep.name || "—"}
                    {dep.relation && (
                      <span
                        style={{
                          marginLeft: 8,
                          padding: "2px 10px",
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {dep.relation}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 20,
                      fontSize: 12,
                      color: "#64748b",
                      flexWrap: "wrap",
                    }}
                  >
                    {dep.dob && (
                      <span>
                        🎂{" "}
                        {new Date(dep.dob).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    )}
                    {dep.cnic && (
                      <span style={{ fontFamily: "Space Mono, monospace" }}>
                        🪪 {dep.cnic}
                      </span>
                    )}
                    {!dep.dob && !dep.cnic && (
                      <span style={{ color: "#cbd5e1" }}>
                        No additional info
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => startEdit(index)}
                    style={{
                      padding: "7px 14px",
                      background: "#f8faff",
                      border: "1px solid #e2e8f0",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#475569",
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeDependent(index)}
                    style={{
                      padding: "7px 12px",
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 12,
                      color: "#ef4444",
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add new dependent form */}
      {adding && (
        <div
          style={{
            background: "#f0fdf4",
            border: "2px solid #86efac",
            borderRadius: 14,
            padding: 18,
            marginTop: dependents.length > 0 ? 4 : 0,
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "#15803d",
              marginBottom: 14,
            }}
          >
            ➕ New Dependent
          </div>
          <div style={grid4}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Full Name *</label>
              <input
                style={inputStyle}
                value={newDep.name}
                onChange={(e) =>
                  setNewDep((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Full name"
                autoFocus
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Relation</label>
              <select
                style={inputStyle}
                value={newDep.relation}
                onChange={(e) =>
                  setNewDep((p) => ({ ...p, relation: e.target.value }))
                }
              >
                <option value="">Select</option>
                {RELATIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Date of Birth</label>
              <input
                type="date"
                style={inputStyle}
                value={newDep.dob}
                onChange={(e) =>
                  setNewDep((p) => ({ ...p, dob: e.target.value }))
                }
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>CNIC</label>
              <input
                style={inputStyle}
                value={newDep.cnic}
                onChange={(e) =>
                  setNewDep((p) => ({ ...p, cnic: e.target.value }))
                }
                placeholder="XXXXX-XXXXXXX-X"
              />
            </div>
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              marginTop: 14,
              justifyContent: "flex-end",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setNewDep(empty);
              }}
              style={{
                padding: "8px 16px",
                background: "#f1f5f9",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 13,
                color: "#475569",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={addDependent}
              disabled={!newDep.name.trim()}
              style={{
                padding: "8px 18px",
                background: newDep.name.trim() ? "#059669" : "#94a3b8",
                color: "white",
                border: "none",
                borderRadius: 8,
                cursor: newDep.name.trim() ? "pointer" : "not-allowed",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              ✅ Add Dependent
            </button>
          </div>
        </div>
      )}

      {/* Summary badge */}
      {dependents.length > 0 && (
        <div
          style={{
            marginTop: 16,
            padding: "10px 16px",
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: 10,
            fontSize: 13,
            color: "#15803d",
            fontWeight: 600,
          }}
        >
          ✅ {dependents.length} dependent{dependents.length > 1 ? "s" : ""}{" "}
          added
        </div>
      )}
    </div>
  );
}

// ── Main Form ────────────────────────────────────────────────────────────────
export default function EmployeeForm({
  initialData = {},
  departments = [],
  onSubmit,
  loading,
  isEdit = false,
}) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    employeeId: "",
    department: "",
    jobTitle: "",
    bloodGroup: "",
    cnic: "",
    dob: "",
    email: "",
    phone: "",
    bio: "",
    profilePicture: "",
    joiningDate: "",
    emergencyContact: { name: "", phone: "", relation: "" },
    dependents: [],
    ...initialData,
  });

  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [tab, setTab] = useState("basic");
  const [showPass, setShowPass] = useState(false);

  const set = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));
  const setEC = (field, value) =>
    setForm((prev) => ({
      ...prev,
      emergencyContact: { ...prev.emergencyContact, [field]: value },
    }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form, isEdit ? null : credentials);
  };

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "details", label: "Details" },
    { id: "emergency", label: " Emergency" },
    {
      id: "dependents",
      label: ` Dependents${form.dependents?.length ? ` (${form.dependents.length})` : ""}`,
    },
    ...(!isEdit ? [{ id: "credentials", label: "Login" }] : []),
  ];

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    border: "2px solid #e2e8f0",
    borderRadius: 10,
    fontSize: 14,
    outline: "none",
    background: "#f8faff",
    color: "#0f172a",
    transition: "border-color 0.2s",
  };

  const fieldStyle = { display: "flex", flexDirection: "column", gap: 6 };
  const labelStyle = { fontSize: 13, fontWeight: 600, color: "#374151" };
  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 20,
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 28,
          borderBottom: "2px solid #f1f5f9",
          paddingBottom: 0,
        }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            style={{
              padding: "10px 20px",
              border: "none",
              borderBottom:
                tab === t.id ? "2px solid #1a56db" : "2px solid transparent",
              background: "none",
              color: tab === t.id ? "#1a56db" : "#64748b",
              fontWeight: tab === t.id ? 700 : 500,
              fontSize: 14,
              cursor: "pointer",
              marginBottom: -2,
              transition: "all 0.2s",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "basic" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>First Name *</label>
              <input
                required
                style={inputStyle}
                value={form.firstName}
                onChange={(e) => set("firstName", e.target.value)}
                placeholder="Enter Your First Name"
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Last Name *</label>
              <input
                required
                style={inputStyle}
                value={form.lastName}
                onChange={(e) => set("lastName", e.target.value)}
                placeholder="Enter Your Last Name"
              />
            </div>
          </div>
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Email *</label>
              <input
                required
                type="email"
                style={inputStyle}
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="Enter Your Email"
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Phone *</label>
              <input
                required
                style={inputStyle}
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+92-XXX-XXXXXXX"
              />
            </div>
          </div>
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Department *</label>
              <select
                required
                style={inputStyle}
                value={form.department}
                onChange={(e) => set("department", e.target.value)}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Job Title *</label>
              <input
                required
                style={inputStyle}
                value={form.jobTitle}
                onChange={(e) => set("jobTitle", e.target.value)}
                placeholder="Enter Job title e.g (Software Engineer)"
              />
            </div>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Profile Picture</label>
            <ProfilePictureUploader
              value={form.profilePicture}
              onChange={(val) => set("profilePicture", val)}
              firstName={form.firstName}
              lastName={form.lastName}
            />
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Bio</label>
            <textarea
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
              value={form.bio}
              onChange={(e) => set("bio", e.target.value)}
              placeholder="Brief description..."
            />
          </div>
        </div>
      )}

      {/* Details */}
      {tab === "details" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Employee ID</label>
              <input
                style={inputStyle}
                value={form.employeeId}
                onChange={(e) => set("employeeId", e.target.value)}
                placeholder="Enter Employee Id"
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Blood Group</label>
              <select
                style={inputStyle}
                value={form.bloodGroup}
                onChange={(e) => set("bloodGroup", e.target.value)}
              >
                <option value="">Select</option>
                {BLOOD_GROUPS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>CNIC</label>
              <input
                style={inputStyle}
                value={form.cnic}
                onChange={(e) => set("cnic", e.target.value)}
                placeholder="XXXXX-XXXXXXX-X"
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Date of Birth</label>
              <input
                type="date"
                style={inputStyle}
                value={form.dob?.split?.("T")?.[0] || ""}
                onChange={(e) => set("dob", e.target.value)}
              />
            </div>
          </div>
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>CNIC Issue Date</label>
              <input
                type="date"
                style={inputStyle}
                value={form.cnicIssueDate?.split?.("T")?.[0] || ""}
                onChange={(e) => set("cnicIssueDate", e.target.value)}
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>CNIC Expiry Date</label>
              <input
                type="date"
                style={inputStyle}
                value={form.cnicExpiryDate?.split?.("T")?.[0] || ""}
                onChange={(e) => set("cnicExpiryDate", e.target.value)}
              />
            </div>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Joining Date</label>
            <input
              type="date"
              style={inputStyle}
              value={form.joiningDate?.split?.("T")?.[0] || ""}
              onChange={(e) => set("joiningDate", e.target.value)}
            />
          </div>
        </div>
      )}

      {tab === "emergency" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <p style={{ fontSize: 14, color: "#64748b", marginBottom: 4 }}>
            Emergency contact shown on back of employee card
          </p>
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Contact Name</label>
              <input
                style={inputStyle}
                value={form.emergencyContact?.name}
                onChange={(e) => setEC("name", e.target.value)}
                placeholder="Name"
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Relation</label>
              <input
                style={inputStyle}
                value={form.emergencyContact?.relation}
                onChange={(e) => setEC("relation", e.target.value)}
                placeholder="Brother / Father / etc."
              />
            </div>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Contact Phone</label>
            <input
              style={inputStyle}
              value={form.emergencyContact?.phone}
              onChange={(e) => setEC("phone", e.target.value)}
              placeholder="+92-XXX-XXXXXXX"
            />
          </div>
        </div>
      )}

      {/* Dependents */}
      {tab === "dependents" && (
        <DependentsManager
          dependents={form.dependents || []}
          onChange={(val) => set("dependents", val)}
        />
      )}

      {tab === "credentials" && !isEdit && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              background: "#fefce8",
              border: "1px solid #fde047",
              borderRadius: 10,
              padding: 16,
              fontSize: 13,
              color: "#713f12",
            }}
          >
            ⚠️ Optional: Create login credentials for this employee so they can
            access the portal.
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Username</label>
            <input
              style={inputStyle}
              value={credentials.username}
              onChange={(e) =>
                setCredentials((p) => ({ ...p, username: e.target.value }))
              }
              placeholder="Username"
            />
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"}
                style={{ ...inputStyle, paddingRight: 44 }}
                value={credentials.password}
                onChange={(e) =>
                  setCredentials((p) => ({ ...p, password: e.target.value }))
                }
                placeholder="Password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 16,
                }}
              >
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit */}
      <div
        style={{
          marginTop: 32,
          display: "flex",
          justifyContent: "flex-end",
          gap: 12,
        }}
      >
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "12px 32px",
            background: "linear-gradient(135deg, #1a56db, #3b82f6)",
            color: "white",
            border: "none",
            borderRadius: 10,
            fontSize: 15,
            fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
            boxShadow: "0 4px 16px rgba(26,86,219,0.35)",
          }}
        >
          {loading
            ? "Saving..."
            : isEdit
              ? "Update Employee"
              : "Create Employee"}
        </button>
      </div>
    </form>
  );
}
