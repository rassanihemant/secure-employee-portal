import React, { useState, useRef, useCallback } from "react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const DEP_RELATIONS = [
  "Spouse",
  "Son",
  "Daughter",
  "Father",
  "Mother",
  "Brother",
  "Sister",
  "Other",
];

// ─── Validators (unchanged) ────────────────────────────────────────────────
const VALIDATORS = {
  firstName: (v) =>
    !v?.trim()
      ? "First name is required"
      : v.trim().length < 2
        ? "At least 2 characters"
        : /[^a-zA-Z\s\-']/.test(v)
          ? "Only letters, spaces, hyphens allowed"
          : null,
  lastName: (v) =>
    !v?.trim()
      ? "Last name is required"
      : v.trim().length < 2
        ? "At least 2 characters"
        : /[^a-zA-Z\s\-']/.test(v)
          ? "Only letters, spaces, hyphens allowed"
          : null,
  email: (v) =>
    !v?.trim()
      ? "Email is required"
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
        ? "Enter a valid email address"
        : null,
  phone: (v) =>
    !v?.trim()
      ? "Phone is required"
      : !/^[+\d][\d\s\-()]{6,19}$/.test(v.trim())
        ? "Enter a valid phone number (e.g. +92-300-1234567)"
        : null,
  department: (v) => (!v ? "Please select a department" : null),
  jobTitle: (v) =>
    !v?.trim()
      ? "Job title is required"
      : v.trim().length < 2
        ? "At least 2 characters"
        : null,
  cnic: (v) =>
    !v?.trim()
      ? null
      : !/^\d{5}-\d{7}-\d$/.test(v.trim())
        ? "Format must be XXXXX-XXXXXXX-X"
        : null,
  phone_ec: (v) =>
    !v?.trim()
      ? null
      : !/^[+\d][\d\s\-()]{6,19}$/.test(v.trim())
        ? "Enter a valid phone number"
        : null,
};
const validateField = (name, value) => VALIDATORS[name]?.(value) ?? null;

// ─── Global CSS injected once ──────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap');

  .ef-wrap * { font-family: 'Nunito', 'Segoe UI', sans-serif; box-sizing: border-box; }

  @keyframes ef-slidein { from { opacity:0; transform:translateY(-5px); } to { opacity:1; transform:translateY(0); } }
  @keyframes ef-shake   { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-5px)} 40%,80%{transform:translateX(5px)} }
  @keyframes ef-fadein  { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }

  .ef-input {
    width: 100%; padding: 10px 14px;
    border: 1.5px solid #e5e7eb; border-radius: 8px;
    font-size: 14px; font-family: inherit; outline: none;
    background: #fff; color: #111827;
    transition: border-color 0.18s, box-shadow 0.18s;
  }
  .ef-input:focus {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99,102,241,0.12);
  }
  .ef-input.err {
    border-color: #f87171;
    background: #fff7f7;
  }
  .ef-input.err:focus {
    border-color: #ef4444;
    box-shadow: 0 0 0 3px rgba(239,68,68,0.1);
  }

  .ef-tab {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 18px; border-radius: 999px; border: none;
    font-size: 13px; font-weight: 600; cursor: pointer;
    transition: all 0.18s ease; white-space: nowrap;
    position: relative;
  }
  .ef-tab.active  { background: #6366f1; color: #fff; box-shadow: 0 2px 10px rgba(99,102,241,0.35); }
  .ef-tab.inactive{ background: #f3f4f6; color: #6b7280; }
  .ef-tab.inactive:hover { background: #e5e7eb; color: #374151; }

  .ef-section {
    background: #fff; border: 1px solid #f0f0f0;
    border-radius: 14px; padding: 24px;
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
    animation: ef-fadein 0.2s ease-out;
  }

  .ef-section-title {
    font-size: 12px; font-weight: 700; letter-spacing: 0.08em;
    text-transform: uppercase; color: #9ca3af;
    margin: 0 0 18px; padding-bottom: 12px;
    border-bottom: 1px solid #f3f4f6;
  }

  .ef-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .ef-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 18px; }

  .ef-label {
    display: block; font-size: 13px; font-weight: 600;
    color: #374151; margin-bottom: 6px;
  }
  .ef-label .req { color: #ef4444; margin-left: 2px; }

  .ef-field-err {
    display: flex; align-items: center; gap: 4px;
    margin-top: 5px; font-size: 12px; font-weight: 600;
    color: #dc2626; animation: ef-slidein 0.15s ease-out;
  }

  .ef-dep-row {
    background: #fff; border: 1.5px solid #f0f0f0;
    border-radius: 12px; padding: 14px 18px;
    display: flex; align-items: center; gap: 16px;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .ef-dep-row:hover { border-color: #d1d5db; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }

  .ef-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 9px 18px; border-radius: 8px; border: none;
    font-size: 13px; font-weight: 700; cursor: pointer;
    font-family: inherit; transition: all 0.18s ease;
  }
  .ef-btn-primary   { background: #6366f1; color: #fff; box-shadow: 0 2px 10px rgba(99,102,241,0.3); }
  .ef-btn-primary:hover { background: #4f46e5; box-shadow: 0 4px 16px rgba(99,102,241,0.4); transform: translateY(-1px); }
  .ef-btn-ghost     { background: #f3f4f6; color: #4b5563; }
  .ef-btn-ghost:hover { background: #e5e7eb; }
  .ef-btn-danger    { background: #fef2f2; color: #ef4444; border: 1px solid #fecaca; }
  .ef-btn-danger:hover { background: #fee2e2; }
  .ef-btn-outline   { background: #fff; color: #4b5563; border: 1.5px solid #e5e7eb; }
  .ef-btn-outline:hover { background: #f9fafb; border-color: #d1d5db; }

  .ef-empty-state {
    text-align: center; padding: 48px 24px;
    border: 2px dashed #e5e7eb; border-radius: 14px;
    background: #fafafa;
  }

  .ef-badge {
    display: inline-block; padding: 2px 10px;
    border-radius: 999px; font-size: 11px; font-weight: 700;
  }

  .ef-submit-bar {
    display: flex; align-items: center;
    justify-content: space-between;
    padding: 18px 24px;
    background: #fff; border: 1px solid #f0f0f0;
    border-radius: 14px;
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
    margin-top: 24px;
  }

  .ef-submit-btn {
    padding: 11px 36px; border-radius: 10px; border: none;
    font-size: 15px; font-weight: 700; font-family: inherit;
    background: linear-gradient(135deg, #6366f1, #818cf8);
    color: #fff; cursor: pointer;
    box-shadow: 0 4px 18px rgba(99,102,241,0.35);
    transition: all 0.2s ease;
  }
  .ef-submit-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 24px rgba(99,102,241,0.45);
  }
  .ef-submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  .ef-error-banner {
    display: flex; align-items: flex-start; gap: 12px;
    padding: 14px 18px; border-radius: 10px;
    background: #fef2f2; border: 1px solid #fecaca;
    margin-bottom: 16px;
    animation: ef-shake 0.35s ease-out;
  }

  .ef-upload-zone {
    border: 2px dashed #d1d5db; border-radius: 12px;
    padding: 20px 16px; text-align: center; cursor: pointer;
    transition: all 0.2s;
  }
  .ef-upload-zone:hover, .ef-upload-zone.drag { border-color: #6366f1; background: #eef2ff; }
  .ef-upload-zone.err-zone { border-color: #f87171; background: #fff7f7; }
`;

// ─── Field wrapper ────────────────────────────────────────────────────────
function Field({ label, required, error, show, children, style }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", ...style }}>
      {label && (
        <label className="ef-label">
          {label}
          {required && <span className="req">*</span>}
        </label>
      )}
      {children}
      {show && error && (
        <div className="ef-field-err">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}

// ─── Profile Picture Uploader (logic unchanged, UI refreshed) ─────────────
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
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX = 400,
          size = Math.min(img.width, img.height);
        canvas.width = MAX;
        canvas.height = MAX;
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
            MAX,
            MAX,
          );
        onChange(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) processFile(f);
  }, []);
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };
  const handleDragLeave = () => setDragging(false);
  const handleFileInput = (e) => {
    if (e.target.files[0]) processFile(e.target.files[0]);
  };

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
      {/* Preview */}
      <div style={{ flexShrink: 0, position: "relative" }}>
        {value ? (
          <img
            src={value}
            alt="Profile"
            style={{
              width: 88,
              height: 88,
              borderRadius: 16,
              objectFit: "cover",
              border: "2px solid #e5e7eb",
              boxShadow: "0 4px 14px rgba(0,0,0,0.1)",
            }}
          />
        ) : (
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 16,
              background: "linear-gradient(135deg,#e0e7ff,#c7d2fe)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 800,
              color: "#4f46e5",
              border: "2px dashed #a5b4fc",
            }}
          >
            {initials}
          </div>
        )}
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
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: "#ef4444",
              color: "#fff",
              border: "2px solid #fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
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
          className={`ef-upload-zone${dragging ? " drag" : ""}${error ? " err-zone" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current.click()}
        >
          <div style={{ fontSize: 24, marginBottom: 6 }}>
            {dragging ? "📂" : "🖼️"}
          </div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#374151",
              marginBottom: 3,
            }}
          >
            {value
              ? "Click or drag to replace photo"
              : "Click or drag photo here"}
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af" }}>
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

// ─── Dependent form panel ─────────────────────────────────────────────────
function DepForm({
  dep,
  setDep,
  onSave,
  onCancel,
  saveLabel,
  titleText,
  isEdit,
  depErrors,
}) {
  return (
    <div
      style={{
        background: isEdit ? "#f5f3ff" : "#f0fdf4",
        border: `1.5px solid ${isEdit ? "#c4b5fd" : "#86efac"}`,
        borderRadius: 12,
        padding: 18,
        marginBottom: 12,
      }}
    >
      <div
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: isEdit ? "#7c3aed" : "#15803d",
          marginBottom: 14,
        }}
      >
        {titleText}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.5fr 1fr 1fr 1.5fr",
          gap: 12,
          alignItems: "start",
        }}
      >
        {/* Name */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <label className="ef-label">
            Full Name <span className="req">*</span>
          </label>
          <input
            className={`ef-input${depErrors.name ? " err" : ""}`}
            value={dep.name}
            placeholder="Full name"
            onChange={(e) => setDep((p) => ({ ...p, name: e.target.value }))}
          />
          {depErrors.name && (
            <div className="ef-field-err">⚠ {depErrors.name}</div>
          )}
        </div>
        {/* Relation */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <label className="ef-label">Relation</label>
          <select
            className="ef-input"
            value={dep.relation}
            onChange={(e) =>
              setDep((p) => ({ ...p, relation: e.target.value }))
            }
          >
            <option value="">Select</option>
            {DEP_RELATIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        {/* DOB */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <label className="ef-label">Date of Birth</label>
          <input
            type="date"
            className="ef-input"
            value={dep.dob?.split?.("T")?.[0] || ""}
            onChange={(e) => setDep((p) => ({ ...p, dob: e.target.value }))}
          />
        </div>
        {/* CNIC */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <label className="ef-label">CNIC</label>
          <input
            className={`ef-input${depErrors.cnic ? " err" : ""}`}
            value={dep.cnic}
            placeholder="XXXXX-XXXXXXX-X"
            onChange={(e) => setDep((p) => ({ ...p, cnic: e.target.value }))}
          />
          {depErrors.cnic && (
            <div className="ef-field-err">⚠ {depErrors.cnic}</div>
          )}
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
          className="ef-btn ef-btn-ghost"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className={`ef-btn ef-btn-primary`}
          onClick={onSave}
        >
          {saveLabel}
        </button>
      </div>
    </div>
  );
}

// ─── Dependents Manager (logic unchanged) ────────────────────────────────
function DependentsManager({ dependents = [], onChange }) {
  const empty = { name: "", relation: "", dob: "", cnic: "" };
  const [adding, setAdding] = useState(false);
  const [newDep, setNewDep] = useState(empty);
  const [editIndex, setEditIndex] = useState(null);
  const [editDep, setEditDep] = useState(empty);
  const [depErrors, setDepErrors] = useState({});

  const validateCnic = (v) =>
    v && !/^\d{5}-\d{7}-\d$/.test(v.trim()) ? "Format: XXXXX-XXXXXXX-X" : null;

  const addDependent = () => {
    const errs = {};
    if (!newDep.name.trim()) errs.name = "Name is required";
    if (validateCnic(newDep.cnic)) errs.cnic = validateCnic(newDep.cnic);
    if (Object.keys(errs).length) {
      setDepErrors(errs);
      return;
    }
    onChange([...dependents, { ...newDep }]);
    setNewDep(empty);
    setAdding(false);
    setDepErrors({});
  };

  const removeDependent = (i) =>
    onChange(dependents.filter((_, idx) => idx !== i));

  const startEdit = (i) => {
    setEditIndex(i);
    setEditDep({ ...dependents[i] });
    setDepErrors({});
  };
  const cancelEdit = () => {
    setEditIndex(null);
    setEditDep(empty);
    setDepErrors({});
  };
  const saveEdit = () => {
    const errs = {};
    if (!editDep.name.trim()) errs.name = "Name is required";
    if (validateCnic(editDep.cnic)) errs.cnic = validateCnic(editDep.cnic);
    if (Object.keys(errs).length) {
      setDepErrors(errs);
      return;
    }
    const updated = [...dependents];
    updated[editIndex] = { ...editDep };
    onChange(updated);
    setEditIndex(null);
    setEditDep(empty);
    setDepErrors({});
  };

  const relationIcon = (rel) =>
    ({ Spouse: "💑", Son: "👦", Daughter: "👧", Father: "👨", Mother: "👩" })[
      rel
    ] || "👤";

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <p style={{ fontSize: 14, color: "#6b7280", margin: 0 }}>
          Add family members or dependents linked to this employee.
        </p>
        {!adding && (
          <button
            type="button"
            className="ef-btn ef-btn-primary"
            onClick={() => {
              setAdding(true);
              setEditIndex(null);
              setDepErrors({});
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Dependent
          </button>
        )}
      </div>

      {dependents.length === 0 && !adding && (
        <div className="ef-empty-state">
          <div style={{ fontSize: 42, marginBottom: 10 }}>👨‍👩‍👧‍👦</div>
          <p style={{ fontWeight: 700, color: "#6b7280", margin: "0 0 4px" }}>
            No dependents added yet
          </p>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: 0 }}>
            Click "Add Dependent" to add family members
          </p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {dependents.map((dep, index) => (
          <div key={index}>
            {editIndex === index ? (
              <DepForm
                dep={editDep}
                setDep={setEditDep}
                onSave={saveEdit}
                onCancel={cancelEdit}
                saveLabel="Save Changes"
                isEdit={true}
                titleText={`Editing Dependent #${index + 1}`}
                depErrors={depErrors}
              />
            ) : (
              <div className="ef-dep-row">
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    flexShrink: 0,
                    background: "linear-gradient(135deg,#e0e7ff,#c7d2fe)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                  }}
                >
                  {relationIcon(dep.relation)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 14,
                      color: "#111827",
                      marginBottom: 3,
                    }}
                  >
                    {dep.name || "—"}
                    {dep.relation && (
                      <span
                        className="ef-badge"
                        style={{
                          marginLeft: 8,
                          background: "#eef2ff",
                          color: "#4f46e5",
                        }}
                      >
                        {dep.relation}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 16,
                      fontSize: 12,
                      color: "#6b7280",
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
                      <span style={{ fontFamily: "monospace" }}>
                        🪪 {dep.cnic}
                      </span>
                    )}
                    {!dep.dob && !dep.cnic && (
                      <span style={{ color: "#d1d5db" }}>
                        No additional info
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="ef-btn ef-btn-outline"
                    style={{ padding: "6px 14px", fontSize: 12 }}
                    onClick={() => startEdit(index)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="ef-btn ef-btn-danger"
                    style={{ padding: "6px 12px", fontSize: 12 }}
                    onClick={() => removeDependent(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {adding && (
        <div style={{ marginTop: dependents.length ? 12 : 0 }}>
          <DepForm
            dep={newDep}
            setDep={setNewDep}
            onSave={addDependent}
            onCancel={() => {
              setAdding(false);
              setNewDep(empty);
              setDepErrors({});
            }}
            saveLabel="Add Dependent"
            isEdit={false}
            titleText="New Dependent"
            depErrors={depErrors}
          />
        </div>
      )}

      {dependents.length > 0 && (
        <div
          style={{
            marginTop: 14,
            padding: "10px 16px",
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: 10,
            fontSize: 13,
            color: "#15803d",
            fontWeight: 600,
          }}
        >
          ✓ {dependents.length} dependent{dependents.length > 1 ? "s" : ""}{" "}
          added
        </div>
      )}
    </div>
  );
}

// ─── Tab step icons ──────────────────────────────────────────────────────
const TAB_ICONS = {
  basic: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  details: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  emergency: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.4h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  dependents: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
};

// ─── Main Form ────────────────────────────────────────────────────────────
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

  const [tab, setTab] = useState("basic");
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const set = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    const err = validateField(field, value);
    setErrors((p) => ({ ...p, [field]: err }));
  };
  const setEC = (field, value) => {
    setForm((p) => ({
      ...p,
      emergencyContact: { ...p.emergencyContact, [field]: value },
    }));
    if (field === "phone") {
      const err = validateField("phone_ec", value);
      setErrors((p) => ({ ...p, phone_ec: err }));
    }
  };
  const touch = (field) => setTouched((p) => ({ ...p, [field]: true }));

  const validateAll = () => {
    const newErrors = {};
    [
      "firstName",
      "lastName",
      "email",
      "phone",
      "department",
      "jobTitle",
    ].forEach((f) => {
      const e = validateField(f, form[f]);
      if (e) newErrors[f] = e;
    });
    if (form.cnic) {
      const e = validateField("cnic", form.cnic);
      if (e) newErrors.cnic = e;
    }
    if (form.emergencyContact?.phone) {
      const e = validateField("phone_ec", form.emergencyContact.phone);
      if (e) newErrors.phone_ec = e;
    }
    setErrors(newErrors);
    const allTouched = {};
    [
      "firstName",
      "lastName",
      "email",
      "phone",
      "department",
      "jobTitle",
      "cnic",
      "phone_ec",
    ].forEach((f) => (allTouched[f] = true));
    setTouched(allTouched);
    return Object.keys(newErrors).length === 0;
  };

  const TAB_FIELDS = {
    basic: [
      "firstName",
      "lastName",
      "email",
      "phone",
      "department",
      "jobTitle",
    ],
    details: ["cnic"],
    emergency: ["phone_ec"],
  };
  const tabErrCount = (id) =>
    !submitAttempted
      ? 0
      : (TAB_FIELDS[id] || []).filter((f) => errors[f]).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (!validateAll()) {
      for (const t of ["basic", "details", "emergency", "dependents"]) {
        if (
          (TAB_FIELDS[t] || []).some(
            (f) =>
              !!validateField(
                f,
                f === "phone_ec" ? form.emergencyContact?.phone : form[f],
              ),
          )
        ) {
          setTab(t);
          break;
        }
      }
      return;
    }
    onSubmit(form);
  };

  const showErr = (field) =>
    (submitAttempted || touched[field]) && !!errors[field];

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "details", label: "Details" },
    { id: "emergency", label: "Emergency" },
    {
      id: "dependents",
      label: `Dependents${form.dependents?.length ? ` (${form.dependents.length})` : ""}`,
    },
  ];

  return (
    <div className="ef-wrap">
      <style>{STYLES}</style>

      {/* ── Step tab bar ─────────────────────────────────────────── */}
      <div
        style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}
      >
        {tabs.map(({ id, label }) => {
          const errCount = tabErrCount(id);
          return (
            <button
              key={id}
              type="button"
              className={`ef-tab ${tab === id ? "active" : "inactive"}`}
              onClick={() => setTab(id)}
            >
              {TAB_ICONS[id]}
              {label}
              {errCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: -5,
                    right: -5,
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "#ef4444",
                    color: "#fff",
                    fontSize: 9,
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
                  }}
                >
                  {errCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* ════════════════════ BASIC INFO ════════════════════════ */}
        {tab === "basic" && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              animation: "ef-fadein 0.2s ease-out",
            }}
          >
            {/* Name row */}
            <div className="ef-section">
              <p className="ef-section-title">Personal Details</p>
              <div className="ef-grid-2" style={{ marginBottom: 16 }}>
                <Field
                  label="First Name"
                  required
                  error={errors.firstName}
                  show={showErr("firstName")}
                >
                  <input
                    className={`ef-input${showErr("firstName") ? " err" : ""}`}
                    value={form.firstName}
                    placeholder="Enter first name"
                    onChange={(e) => set("firstName", e.target.value)}
                    onBlur={() => touch("firstName")}
                  />
                </Field>
                <Field
                  label="Last Name"
                  required
                  error={errors.lastName}
                  show={showErr("lastName")}
                >
                  <input
                    className={`ef-input${showErr("lastName") ? " err" : ""}`}
                    value={form.lastName}
                    placeholder="Enter last name"
                    onChange={(e) => set("lastName", e.target.value)}
                    onBlur={() => touch("lastName")}
                  />
                </Field>
              </div>
              <div className="ef-grid-2">
                <Field
                  label="Email Address"
                  required
                  error={errors.email}
                  show={showErr("email")}
                >
                  <input
                    type="email"
                    className={`ef-input${showErr("email") ? " err" : ""}`}
                    value={form.email}
                    placeholder="employee@company.com"
                    onChange={(e) => set("email", e.target.value)}
                    onBlur={() => touch("email")}
                  />
                </Field>
                <Field
                  label="Phone Number"
                  required
                  error={errors.phone}
                  show={showErr("phone")}
                >
                  <input
                    className={`ef-input${showErr("phone") ? " err" : ""}`}
                    value={form.phone}
                    placeholder="+92-300-1234567"
                    onChange={(e) => set("phone", e.target.value)}
                    onBlur={() => touch("phone")}
                  />
                </Field>
              </div>
            </div>

            {/* Role row */}
            <div className="ef-section">
              <p className="ef-section-title">Role & Department</p>
              <div className="ef-grid-2">
                <Field
                  label="Department"
                  required
                  error={errors.department}
                  show={showErr("department")}
                >
                  <select
                    className={`ef-input${showErr("department") ? " err" : ""}`}
                    value={form.department}
                    onChange={(e) => set("department", e.target.value)}
                    onBlur={() => touch("department")}
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Job Title"
                  required
                  error={errors.jobTitle}
                  show={showErr("jobTitle")}
                >
                  <input
                    className={`ef-input${showErr("jobTitle") ? " err" : ""}`}
                    value={form.jobTitle}
                    placeholder="e.g. Senior Analyst"
                    onChange={(e) => set("jobTitle", e.target.value)}
                    onBlur={() => touch("jobTitle")}
                  />
                </Field>
              </div>
            </div>

            {/* Photo & Bio */}
            <div className="ef-section">
              <p className="ef-section-title">Profile Picture</p>
              <ProfilePictureUploader
                value={form.profilePicture}
                onChange={(v) => set("profilePicture", v)}
                firstName={form.firstName}
                lastName={form.lastName}
              />
            </div>

            <div className="ef-section">
              <p className="ef-section-title">Short Bio</p>
              <textarea
                rows={3}
                className="ef-input"
                style={{ resize: "vertical" }}
                value={form.bio}
                placeholder="A brief description of the employee..."
                onChange={(e) => set("bio", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* ════════════════════ DETAILS ═══════════════════════════ */}
        {tab === "details" && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              animation: "ef-fadein 0.2s ease-out",
            }}
          >
            <div className="ef-section">
              <p className="ef-section-title">Identity Information</p>
              <div className="ef-grid-2" style={{ marginBottom: 16 }}>
                <Field label="Employee ID">
                  <input
                    className="ef-input"
                    value={form.employeeId}
                    placeholder="Auto-generated if left empty"
                    onChange={(e) => set("employeeId", e.target.value)}
                  />
                </Field>
                <Field label="Blood Group">
                  <select
                    className="ef-input"
                    value={form.bloodGroup}
                    onChange={(e) => set("bloodGroup", e.target.value)}
                  >
                    <option value="">Select blood group</option>
                    {BLOOD_GROUPS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="ef-grid-2">
                <Field label="CNIC" error={errors.cnic} show={showErr("cnic")}>
                  <input
                    className={`ef-input${showErr("cnic") ? " err" : ""}`}
                    value={form.cnic}
                    placeholder="XXXXX-XXXXXXX-X"
                    maxLength={15}
                    onChange={(e) => {
                      set("cnic", e.target.value);
                    }}
                    onBlur={() => touch("cnic")}
                  />
                </Field>
                <Field label="Date of Birth">
                  <input
                    type="date"
                    className="ef-input"
                    value={form.dob?.split?.("T")?.[0] || ""}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={(e) => set("dob", e.target.value)}
                  />
                </Field>
              </div>
            </div>

            <div className="ef-section">
              <div className="ef-grid-3">
                <Field label="CNIC Issue Date">
                  <input
                    type="date"
                    className="ef-input"
                    value={form.cnicIssueDate?.split?.("T")?.[0] || ""}
                    onChange={(e) => set("cnicIssueDate", e.target.value)}
                  />
                </Field>
                <Field label="CNIC Expiry Date">
                  <input
                    type="date"
                    className="ef-input"
                    value={form.cnicExpiryDate?.split?.("T")?.[0] || ""}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => set("cnicExpiryDate", e.target.value)}
                  />
                </Field>
                <Field label="Joining Date">
                  <input
                    type="date"
                    className="ef-input"
                    value={form.joiningDate?.split?.("T")?.[0] || ""}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={(e) => set("joiningDate", e.target.value)}
                  />
                </Field>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════ EMERGENCY ══════════════════════════ */}
        {tab === "emergency" && (
          <div style={{ animation: "ef-fadein 0.2s ease-out" }}>
            <div className="ef-section">
              <p className="ef-section-title">Emergency Contact</p>

              <div className="ef-grid-2" style={{ marginBottom: 16 }}>
                <Field label="Contact Name">
                  <input
                    className="ef-input"
                    value={form.emergencyContact?.name}
                    placeholder="Full name"
                    onChange={(e) => setEC("name", e.target.value)}
                  />
                </Field>
                <Field label="Relationship">
                  <input
                    className="ef-input"
                    value={form.emergencyContact?.relation}
                    placeholder="e.g. Father, Spouse, Sibling"
                    onChange={(e) => setEC("relation", e.target.value)}
                  />
                </Field>
              </div>
              <Field
                label="Contact Phone Number"
                error={errors.phone_ec}
                show={showErr("phone_ec")}
              >
                <input
                  className={`ef-input${showErr("phone_ec") ? " err" : ""}`}
                  value={form.emergencyContact?.phone}
                  placeholder="+92-300-1234567"
                  onChange={(e) => setEC("phone", e.target.value)}
                  onBlur={() => touch("phone_ec")}
                />
              </Field>
            </div>
          </div>
        )}

        {tab === "dependents" && (
          <div
            className="ef-section"
            style={{ animation: "ef-fadein 0.2s ease-out" }}
          >
            <p className="ef-section-title">Family & Dependents</p>
            <DependentsManager
              dependents={form.dependents || []}
              onChange={(v) => set("dependents", v)}
            />
          </div>
        )}

        <div className="ef-submit-bar">
          <div>
            {submitAttempted &&
            Object.keys(errors).filter((k) => errors[k]).length > 0 ? (
              <div
                className="ef-error-banner"
                style={{ margin: 0, padding: "10px 14px" }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2"
                  style={{ flexShrink: 0, marginTop: 1 }}
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <div>
                  <div
                    style={{ fontSize: 13, fontWeight: 700, color: "#b91c1c" }}
                  >
                    {Object.keys(errors).filter((k) => errors[k]).length} error
                    {Object.keys(errors).filter((k) => errors[k]).length > 1
                      ? "s"
                      : ""}{" "}
                    to fix
                  </div>
                  <div style={{ fontSize: 12, color: "#dc2626" }}>
                    Check tabs with red badges above.
                  </div>
                </div>
              </div>
            ) : (
              <span style={{ fontSize: 13, color: "#9ca3af" }}>
                {isEdit
                  ? "Review your changes before saving."
                  : "All required fields must be filled."}
              </span>
            )}
          </div>
          <button type="submit" className="ef-submit-btn" disabled={loading}>
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  style={{ animation: "spin 0.8s linear infinite" }}
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Saving...
              </span>
            ) : isEdit ? (
              "Save Changes"
            ) : (
              "Create Employee"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
