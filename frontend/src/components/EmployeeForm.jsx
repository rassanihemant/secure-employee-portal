import React, { useState, useRef, useCallback } from "react";
import {
  MdPerson,
  MdCalendarMonth,
  MdPhone,
  MdPeopleAlt,
  MdAdd,
  MdEdit,
  MdDelete,
  MdWarning,
  MdCheckCircle,
  MdImage,
} from "react-icons/md";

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

// ─── Validators ─────────────────────────────────────────────────────────────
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
      : !/^[+\d][\d\s\-()]{11,19}$/.test(v.trim())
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

//Global Styles
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap');

  .ef-wrap { font-family: 'Nunito', 'Segoe UI', sans-serif; }
  .ef-wrap * { font-family: inherit; }

  @keyframes ef-fadein  { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  @keyframes ef-slidein { from { opacity:0; transform:translateY(-5px); } to { opacity:1; transform:translateY(0); } }
  @keyframes ef-shake   { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-5px)} 40%,80%{transform:translateX(5px)} }
  @keyframes spin       { to { transform: rotate(360deg); } }

  .ef-fadein  { animation: ef-fadein  0.2s ease-out; }
  .ef-slidein { animation: ef-slidein 0.15s ease-out; }
  .ef-shake   { animation: ef-shake   0.35s ease-out; }

  /* Tab pill — active uses indigo which BS doesn't have */
  .ef-tab-active   { background: #6366f1 !important; color: #fff !important; box-shadow: 0 2px 10px rgba(99,102,241,0.35); }
  .ef-tab-inactive { background: #f3f4f6; color: #6b7280; }
  .ef-tab-inactive:hover { background: #e5e7eb; color: #374151; }

  /* Input focus ring — indigo */
  .ef-input:focus {
    border-color: #6366f1 !important;
    box-shadow: 0 0 0 3px rgba(99,102,241,0.14) !important;
    outline: none;
  }
  .ef-input.is-invalid:focus {
    border-color: #ef4444 !important;
    box-shadow: 0 0 0 3px rgba(239,68,68,0.12) !important;
  }

  /* Submit button gradient */
  .ef-submit-btn {
    background: linear-gradient(135deg, #6366f1, #818cf8);
    border: none; color: #fff; font-weight: 700;
    font-family: inherit; font-size: 15px;
    padding: 11px 36px; border-radius: 10px;
    box-shadow: 0 4px 18px rgba(99,102,241,0.35);
    transition: all 0.2s ease; cursor: pointer;
  }
  .ef-submit-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 24px rgba(99,102,241,0.45);
  }
  .ef-submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  /* Upload zone */
  .ef-upload-zone {
    border: 2px dashed #d1d5db; border-radius: 12px;
    padding: 20px 16px; text-align: center; cursor: pointer;
    transition: all 0.2s;
  }
  .ef-upload-zone:hover, .ef-upload-zone.drag { border-color: #6366f1; background: #eef2ff; }
  .ef-upload-zone.err-zone { border-color: #f87171; background: #fff7f7; }

  /* Error badge on tab */
  .tab-err-badge {
    position: absolute; top: -5px; right: -5px;
    width: 16px; height: 16px; border-radius: 50%;
    background: #ef4444; color: #fff;
    font-size: 9px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 1px 4px rgba(0,0,0,0.2);
  }

  /* Dep row hover */
  .ef-dep-row { transition: border-color 0.15s, box-shadow 0.15s; }
  .ef-dep-row:hover { border-color: #d1d5db !important; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
`;

// ─── Field wrapper ─────────────────────────────────────────────────────────
function Field({ label, required, error, show, children }) {
  return (
    <div className="d-flex flex-column">
      {label && (
        <label
          className="form-label fw-semibold mb-1"
          style={{ fontSize: 13, color: "#374151" }}
        >
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </label>
      )}
      {children}
      {show && error && (
        <div
          className="d-flex align-items-center gap-1 mt-1 ef-slidein"
          style={{ fontSize: 12, fontWeight: 600, color: "#dc2626" }}
        >
          <MdWarning size={13} />
          {error}
        </div>
      )}
    </div>
  );
}

// ─── Profile Picture Uploader ──────────────────────────────────────────────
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
    <div className="d-flex gap-3 align-items-start">
      {/* Preview */}
      <div className="flex-shrink-0 position-relative">
        {value ? (
          <img
            src={value}
            alt="Profile"
            className="rounded-3 border"
            style={{
              width: 88,
              height: 88,
              objectFit: "cover",
              boxShadow: "0 4px 14px rgba(0,0,0,0.1)",
            }}
          />
        ) : (
          <div
            className="rounded-3 d-flex align-items-center justify-content-center fw-bold"
            style={{
              width: 88,
              height: 88,
              fontSize: 28,
              color: "#4f46e5",
              background: "linear-gradient(135deg,#e0e7ff,#c7d2fe)",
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
            className="btn btn-danger d-flex align-items-center justify-content-center p-0 border border-white position-absolute"
            style={{
              width: 22,
              height: 22,
              borderRadius: "50%",
              top: -8,
              right: -8,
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
      <div className="flex-grow-1">
        <div
          className={`ef-upload-zone${dragging ? " drag" : ""}${error ? " err-zone" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current.click()}
        >
          <MdImage
            size={28}
            className="mb-1"
            style={{ color: dragging ? "#6366f1" : "#9ca3af" }}
          />
          <div
            className="fw-semibold mb-1"
            style={{ fontSize: 13, color: "#374151" }}
          >
            {value
              ? "Click or drag to replace photo"
              : "Click or drag photo here"}
          </div>
          <div className="text-muted" style={{ fontSize: 12 }}>
            JPG, PNG, WebP · Max 2MB · Auto-cropped to square
          </div>
        </div>
        {error && (
          <div
            className="d-flex align-items-center gap-1 mt-2 rounded-2 px-3 py-2"
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              fontSize: 12,
              color: "#b91c1c",
              fontWeight: 600,
            }}
          >
            <MdWarning size={14} /> {error}
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileInput}
          className="d-none"
        />
      </div>
    </div>
  );
}

// ─── Dependent Form Panel ──────────────────────────────────────────────────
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
      className="rounded-3 p-3 mb-3"
      style={{
        background: isEdit ? "#f5f3ff" : "#f0fdf4",
        border: `1.5px solid ${isEdit ? "#c4b5fd" : "#86efac"}`,
      }}
    >
      <div
        className="fw-bold mb-3"
        style={{ fontSize: 13, color: isEdit ? "#7c3aed" : "#15803d" }}
      >
        {titleText}
      </div>
      <div className="row g-3 align-items-start">
        {/* Name */}
        <div className="col-md-4">
          <label
            className="form-label fw-semibold mb-1"
            style={{ fontSize: 13 }}
          >
            Full Name <span className="text-danger">*</span>
          </label>
          <input
            className={`form-control ef-input${depErrors.name ? " is-invalid" : ""}`}
            value={dep.name}
            placeholder="Full name"
            onChange={(e) => setDep((p) => ({ ...p, name: e.target.value }))}
          />
          {depErrors.name && (
            <div
              className="d-flex align-items-center gap-1 mt-1"
              style={{ fontSize: 12, fontWeight: 600, color: "#dc2626" }}
            >
              <MdWarning size={12} />
              {depErrors.name}
            </div>
          )}
        </div>
        {/* Relation */}
        <div className="col-md-2">
          <label
            className="form-label fw-semibold mb-1"
            style={{ fontSize: 13 }}
          >
            Relation
          </label>
          <select
            className="form-select ef-input"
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
        <div className="col-md-3">
          <label
            className="form-label fw-semibold mb-1"
            style={{ fontSize: 13 }}
          >
            Date of Birth
          </label>
          <input
            type="date"
            className="form-control ef-input"
            value={dep.dob?.split?.("T")?.[0] || ""}
            onChange={(e) => setDep((p) => ({ ...p, dob: e.target.value }))}
          />
        </div>
        {/* CNIC */}
        <div className="col-md-3">
          <label
            className="form-label fw-semibold mb-1"
            style={{ fontSize: 13 }}
          >
            CNIC
          </label>
          <input
            className={`form-control ef-input${depErrors.cnic ? " is-invalid" : ""}`}
            value={dep.cnic}
            placeholder="XXXXX-XXXXXXX-X"
            onChange={(e) => setDep((p) => ({ ...p, cnic: e.target.value }))}
          />
          {depErrors.cnic && (
            <div
              className="d-flex align-items-center gap-1 mt-1"
              style={{ fontSize: 12, fontWeight: 600, color: "#dc2626" }}
            >
              <MdWarning size={12} />
              {depErrors.cnic}
            </div>
          )}
        </div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-3">
        <button
          type="button"
          className="btn btn-light btn-sm fw-semibold"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-sm fw-bold text-white"
          style={{ background: "#6366f1" }}
          onClick={onSave}
        >
          {saveLabel}
        </button>
      </div>
    </div>
  );
}

// ─── Dependents Manager ────────────────────────────────────────────────────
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
      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className="text-muted mb-0" style={{ fontSize: 14 }}>
          Add family members or dependents linked to this employee.
        </p>
        {!adding && (
          <button
            type="button"
            className="btn btn-sm fw-bold text-white d-flex align-items-center gap-1"
            style={{ background: "#6366f1" }}
            onClick={() => {
              setAdding(true);
              setEditIndex(null);
              setDepErrors({});
            }}
          >
            <MdAdd size={16} /> Add Dependent
          </button>
        )}
      </div>

      {dependents.length === 0 && !adding && (
        <div
          className="text-center py-5 rounded-3 border border-2 border-dashed"
          style={{ borderStyle: "dashed", background: "#fafafa" }}
        >
          <div style={{ fontSize: 42 }}>👨‍👩‍👧‍👦</div>
          <p className="fw-bold text-secondary mb-1 mt-2">
            No dependents added yet
          </p>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>
            Click "Add Dependent" to add family members
          </p>
        </div>
      )}

      <div className="d-flex flex-column gap-2">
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
              <div
                className="ef-dep-row d-flex align-items-center gap-3 rounded-3 p-3"
                style={{ background: "#fff", border: "1.5px solid #f0f0f0" }}
              >
                <div
                  className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
                  style={{
                    width: 42,
                    height: 42,
                    background: "linear-gradient(135deg,#e0e7ff,#c7d2fe)",
                    fontSize: 20,
                  }}
                >
                  {relationIcon(dep.relation)}
                </div>
                <div className="flex-grow-1 overflow-hidden">
                  <div
                    className="fw-bold mb-1"
                    style={{ fontSize: 14, color: "#111827" }}
                  >
                    {dep.name || "—"}
                    {dep.relation && (
                      <span
                        className="badge ms-2 rounded-pill"
                        style={{
                          background: "#eef2ff",
                          color: "#4f46e5",
                          fontSize: 11,
                        }}
                      >
                        {dep.relation}
                      </span>
                    )}
                  </div>
                  <div
                    className="d-flex flex-wrap gap-3 text-muted"
                    style={{ fontSize: 12 }}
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
                      <span className="text-muted">No additional info</span>
                    )}
                  </div>
                </div>
                <div className="d-flex gap-2 flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                    onClick={() => startEdit(index)}
                  >
                    <MdEdit size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                    onClick={() => removeDependent(index)}
                  >
                    <MdDelete size={13} /> Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {adding && (
        <div className={dependents.length ? "mt-3" : ""}>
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
          className="d-flex align-items-center gap-2 mt-3 rounded-2 px-3 py-2 fw-semibold"
          style={{
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            fontSize: 13,
            color: "#15803d",
          }}
        >
          <MdCheckCircle size={16} />
          {dependents.length} dependent{dependents.length > 1 ? "s" : ""} added
        </div>
      )}
    </div>
  );
}

// ─── Tab Icons ─────────────────────────────────────────────────────────────
const TAB_ICONS = {
  basic: <MdPerson size={15} />,
  details: <MdCalendarMonth size={15} />,
  emergency: <MdPhone size={15} />,
  dependents: <MdPeopleAlt size={15} />,
};

// ─── Main Form ─────────────────────────────────────────────────────────────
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
    setErrors((p) => ({ ...p, [field]: validateField(field, value) }));
  };
  const setEC = (field, value) => {
    setForm((p) => ({
      ...p,
      emergencyContact: { ...p.emergencyContact, [field]: value },
    }));
    if (field === "phone")
      setErrors((p) => ({ ...p, phone_ec: validateField("phone_ec", value) }));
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

  const sectionClass = "bg-white border rounded-3 p-4 mb-3";
  const sectionTitle =
    "text-uppercase fw-bold text-secondary mb-3 pb-2 border-bottom";

  return (
    <div className="ef-wrap">
      <style>{STYLES}</style>

      {/* ── Tab Bar ─── */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {tabs.map(({ id, label }) => {
          const errCount = tabErrCount(id);
          return (
            <button
              key={id}
              type="button"
              className={`btn btn-sm rounded-pill d-flex align-items-center gap-2 fw-semibold position-relative ${tab === id ? "ef-tab-active" : "ef-tab-inactive"}`}
              style={{ padding: "8px 18px", fontSize: 13, border: "none" }}
              onClick={() => setTab(id)}
            >
              {TAB_ICONS[id]}
              {label}
              {errCount > 0 && (
                <span className="tab-err-badge">{errCount}</span>
              )}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* ════════ BASIC INFO ════════ */}
        {tab === "basic" && (
          <div className="ef-fadein">
            <div className={sectionClass}>
              <p
                className={sectionTitle}
                style={{ fontSize: 11, letterSpacing: "0.08em" }}
              >
                Personal Details
              </p>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <Field
                    label="First Name"
                    required
                    error={errors.firstName}
                    show={showErr("firstName")}
                  >
                    <input
                      className={`form-control ef-input${showErr("firstName") ? " is-invalid" : ""}`}
                      value={form.firstName}
                      placeholder="Enter first name"
                      onChange={(e) => set("firstName", e.target.value)}
                      onBlur={() => touch("firstName")}
                    />
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field
                    label="Last Name"
                    required
                    error={errors.lastName}
                    show={showErr("lastName")}
                  >
                    <input
                      className={`form-control ef-input${showErr("lastName") ? " is-invalid" : ""}`}
                      value={form.lastName}
                      placeholder="Enter last name"
                      onChange={(e) => set("lastName", e.target.value)}
                      onBlur={() => touch("lastName")}
                    />
                  </Field>
                </div>
              </div>
              <div className="row g-3">
                <div className="col-md-6">
                  <Field
                    label="Email Address"
                    required
                    error={errors.email}
                    show={showErr("email")}
                  >
                    <input
                      type="email"
                      className={`form-control ef-input${showErr("email") ? " is-invalid" : ""}`}
                      value={form.email}
                      placeholder="employee@company.com"
                      onChange={(e) => set("email", e.target.value)}
                      onBlur={() => touch("email")}
                    />
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field
                    label="Phone Number"
                    required
                    error={errors.phone}
                    show={showErr("phone")}
                  >
                    <input
                      className={`form-control ef-input${showErr("phone") ? " is-invalid" : ""}`}
                      value={form.phone}
                      placeholder="+92-300-1234567"
                      onChange={(e) => set("phone", e.target.value)}
                      onBlur={() => touch("phone")}
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className={sectionClass}>
              <p
                className={sectionTitle}
                style={{ fontSize: 11, letterSpacing: "0.08em" }}
              >
                Role & Department
              </p>
              <div className="row g-3">
                <div className="col-md-6">
                  <Field
                    label="Department"
                    required
                    error={errors.department}
                    show={showErr("department")}
                  >
                    <select
                      className={`form-select ef-input${showErr("department") ? " is-invalid" : ""}`}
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
                </div>
                <div className="col-md-6">
                  <Field
                    label="Job Title"
                    required
                    error={errors.jobTitle}
                    show={showErr("jobTitle")}
                  >
                    <input
                      className={`form-control ef-input${showErr("jobTitle") ? " is-invalid" : ""}`}
                      value={form.jobTitle}
                      placeholder="e.g. Senior Analyst"
                      onChange={(e) => set("jobTitle", e.target.value)}
                      onBlur={() => touch("jobTitle")}
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className={sectionClass}>
              <p
                className={sectionTitle}
                style={{ fontSize: 11, letterSpacing: "0.08em" }}
              >
                Profile Picture
              </p>
              <ProfilePictureUploader
                value={form.profilePicture}
                onChange={(v) => set("profilePicture", v)}
                firstName={form.firstName}
                lastName={form.lastName}
              />
            </div>

            <div className={sectionClass}>
              <p
                className={sectionTitle}
                style={{ fontSize: 11, letterSpacing: "0.08em" }}
              >
                Short Bio
              </p>
              <textarea
                rows={3}
                className="form-control ef-input"
                style={{ resize: "vertical" }}
                value={form.bio}
                placeholder="A brief description of the employee..."
                onChange={(e) => set("bio", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* ════════ DETAILS ════════ */}
        {tab === "details" && (
          <div className="ef-fadein">
            <div className={sectionClass}>
              <p
                className={sectionTitle}
                style={{ fontSize: 11, letterSpacing: "0.08em" }}
              >
                Identity Information
              </p>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <Field label="Employee ID">
                    <input
                      className="form-control ef-input"
                      value={form.employeeId}
                      placeholder="Auto-generated if left empty"
                      onChange={(e) => set("employeeId", e.target.value)}
                    />
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field label="Blood Group">
                    <select
                      className="form-select ef-input"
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
              </div>
              <div className="row g-3">
                <div className="col-md-6">
                  <Field
                    label="CNIC"
                    error={errors.cnic}
                    show={showErr("cnic")}
                  >
                    <input
                      className={`form-control ef-input${showErr("cnic") ? " is-invalid" : ""}`}
                      value={form.cnic}
                      placeholder="XXXXX-XXXXXXX-X"
                      maxLength={15}
                      onChange={(e) => set("cnic", e.target.value)}
                      onBlur={() => touch("cnic")}
                    />
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field label="Date of Birth">
                    <input
                      type="date"
                      className="form-control ef-input"
                      value={form.dob?.split?.("T")?.[0] || ""}
                      max={new Date().toISOString().split("T")[0]}
                      onChange={(e) => set("dob", e.target.value)}
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className={sectionClass}>
              <div className="row g-3">
                <div className="col-md-4">
                  <Field label="CNIC Issue Date">
                    <input
                      type="date"
                      className="form-control ef-input"
                      value={form.cnicIssueDate?.split?.("T")?.[0] || ""}
                      onChange={(e) => set("cnicIssueDate", e.target.value)}
                    />
                  </Field>
                </div>
                <div className="col-md-4">
                  <Field label="CNIC Expiry Date">
                    <input
                      type="date"
                      className="form-control ef-input"
                      value={form.cnicExpiryDate?.split?.("T")?.[0] || ""}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => set("cnicExpiryDate", e.target.value)}
                    />
                  </Field>
                </div>
                <div className="col-md-4">
                  <Field label="Joining Date">
                    <input
                      type="date"
                      className="form-control ef-input"
                      value={form.joiningDate?.split?.("T")?.[0] || ""}
                      max={new Date().toISOString().split("T")[0]}
                      onChange={(e) => set("joiningDate", e.target.value)}
                    />
                  </Field>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════ EMERGENCY ════════ */}
        {tab === "emergency" && (
          <div className="ef-fadein">
            <div className={sectionClass}>
              <p
                className={sectionTitle}
                style={{ fontSize: 11, letterSpacing: "0.08em" }}
              >
                Emergency Contact
              </p>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <Field label="Contact Name">
                    <input
                      className="form-control ef-input"
                      value={form.emergencyContact?.name}
                      placeholder="Full name"
                      onChange={(e) => setEC("name", e.target.value)}
                    />
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field label="Relationship">
                    <input
                      className="form-control ef-input"
                      value={form.emergencyContact?.relation}
                      placeholder="e.g. Father, Spouse, Sibling"
                      onChange={(e) => setEC("relation", e.target.value)}
                    />
                  </Field>
                </div>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <Field
                    label="Contact Phone Number"
                    error={errors.phone_ec}
                    show={showErr("phone_ec")}
                  >
                    <input
                      className={`form-control ef-input${showErr("phone_ec") ? " is-invalid" : ""}`}
                      value={form.emergencyContact?.phone}
                      placeholder="+92-300-1234567"
                      onChange={(e) => setEC("phone", e.target.value)}
                      onBlur={() => touch("phone_ec")}
                    />
                  </Field>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════ DEPENDENTS ════════ */}
        {tab === "dependents" && (
          <div className={`${sectionClass} ef-fadein`}>
            <p
              className={sectionTitle}
              style={{ fontSize: 11, letterSpacing: "0.08em" }}
            >
              Family & Dependents
            </p>
            <DependentsManager
              dependents={form.dependents || []}
              onChange={(v) => set("dependents", v)}
            />
          </div>
        )}

        {/* ── Submit Bar ── */}
        <div className="d-flex align-items-center justify-content-between bg-white border rounded-3 p-3 mt-4">
          <div>
            {submitAttempted &&
            Object.keys(errors).filter((k) => errors[k]).length > 0 ? (
              <div
                className="d-flex align-items-start gap-2 rounded-2 px-3 py-2 ef-shake"
                style={{ background: "#fef2f2", border: "1px solid #fecaca" }}
              >
                <MdWarning
                  size={18}
                  style={{ color: "#ef4444", flexShrink: 0, marginTop: 1 }}
                />
                <div>
                  <div
                    className="fw-bold"
                    style={{ fontSize: 13, color: "#b91c1c" }}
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
              <span className="text-muted" style={{ fontSize: 13 }}>
                {isEdit
                  ? "Review your changes before saving."
                  : "All required fields must be filled."}
              </span>
            )}
          </div>
          <button type="submit" className="ef-submit-btn" disabled={loading}>
            {loading ? (
              <span className="d-flex align-items-center gap-2">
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
