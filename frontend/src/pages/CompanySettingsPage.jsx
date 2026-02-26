import React, { useState, useEffect, useRef, useCallback } from "react";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import toast from "react-hot-toast";
import {
  MdImage,
  MdPalette,
  MdAccountTree,
  MdInfo,
  MdSave,
  MdDelete,
  MdCheck,
  MdAdd,
  MdClose,
  MdCheckCircle,
} from "react-icons/md";

// ─── Theme color presets ──────────────────────────────────────────────────────
const THEME_COLORS = [
  { name: "Royal Blue", hex: "#1a56db" },
  { name: "Emerald", hex: "#059669" },
  { name: "Crimson", hex: "#dc2626" },
  { name: "Violet", hex: "#7c3aed" },
  { name: "Amber", hex: "#d97706" },
  { name: "Teal", hex: "#0d9488" },
  { name: "Rose", hex: "#e11d48" },
  { name: "Indigo", hex: "#4338ca" },
  { name: "Slate", hex: "#334155" },
  { name: "Cyan", hex: "#0891b2" },
];

// ─── Minimal styles — only what Bootstrap genuinely cannot do ─────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  .cs-wrap * { font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif; }

  @keyframes cs-fadein  { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes cs-spin    { to { transform: rotate(360deg); } }
  @keyframes cs-shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
  @keyframes cs-pop     { 0%{transform:scale(0.95);opacity:0} 100%{transform:scale(1);opacity:1} }

  .cs-fadein { animation: cs-fadein 0.22s ease-out; }

  /* Input theme focus ring — dynamic color, Bootstrap can't do this */
  .cs-input:focus {
    border-color: var(--tc, #6366f1) !important;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--tc, #6366f1) 14%, transparent) !important;
    outline: none;
  }

  /* Sidebar nav item — glass effect on theme bg */
  .cs-nav-item {
    display: flex; align-items: center; gap: 11px;
    padding: 11px 14px; border-radius: 10px; border: none;
    background: transparent; cursor: pointer; width: 100%;
    text-align: left; transition: all 0.16s ease;
    font-family: inherit;
  }
  .cs-nav-item:hover  { background: rgba(255,255,255,0.06); }
  .cs-nav-item.active { background: rgba(255,255,255,0.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1); }

  /* Color swatch */
  .cs-swatch {
    width: 40px; height: 40px; border-radius: 10px; border: none;
    cursor: pointer; transition: transform 0.15s, box-shadow 0.15s;
    display: flex; align-items: center; justify-content: center;
  }
  .cs-swatch:hover  { transform: scale(1.1); }
  .cs-swatch.picked { transform: scale(1.15); }

  /* Department chip — theme-colored, dynamic */
  .cs-chip {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 12px; border-radius: 999px;
    font-size: 13px; font-weight: 600;
    background: color-mix(in srgb, var(--tc, #6366f1) 10%, #fff);
    color: var(--tc, #6366f1);
    border: 1.5px solid color-mix(in srgb, var(--tc, #6366f1) 22%, transparent);
    transition: all 0.15s;
    animation: cs-pop 0.2s ease-out;
  }
  .cs-chip:hover { background: color-mix(in srgb, var(--tc, #6366f1) 16%, #fff); }
  .cs-chip-x {
    background: none; border: none; cursor: pointer;
    color: color-mix(in srgb, var(--tc, #6366f1) 50%, transparent);
    font-size: 16px; line-height: 1; padding: 0;
    transition: color 0.12s; font-family: inherit;
  }
  .cs-chip-x:hover { color: var(--tc, #6366f1); }

  /* Save button — theme-colored */
  .cs-btn-save {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 11px 32px; border-radius: 10px; border: none;
    font-size: 14px; font-weight: 700; font-family: inherit;
    background: var(--tc, #6366f1); color: #fff; cursor: pointer;
    box-shadow: 0 3px 14px color-mix(in srgb, var(--tc, #6366f1) 40%, transparent);
    transition: all 0.2s ease;
  }
  .cs-btn-save:hover:not(:disabled) {
    filter: brightness(1.08); transform: translateY(-1px);
    box-shadow: 0 5px 20px color-mix(in srgb, var(--tc, #6366f1) 50%, transparent);
  }
  .cs-btn-save:disabled { opacity: 0.6; cursor: not-allowed; }

  /* Add-dept button — theme-colored */
  .cs-dept-add {
    padding: 10px 20px; border-radius: 9px; border: none;
    background: var(--tc, #6366f1); color: #fff;
    font-size: 13px; font-weight: 700; font-family: inherit; cursor: pointer;
    transition: filter 0.16s;
    white-space: nowrap;
  }
  .cs-dept-add:hover { filter: brightness(1.08); }

  /* Upload / drop zone */
  .cs-dropzone {
    border: 2px dashed #d1d5db; border-radius: 12px;
    padding: 28px 20px; text-align: center; cursor: pointer;
    transition: all 0.2s;
  }
  .cs-dropzone:hover,
  .cs-dropzone.drag {
    border-color: var(--tc, #6366f1);
    background: color-mix(in srgb, var(--tc, #6366f1) 4%, #fff);
  }

  /* Skeleton */
  .cs-skeleton {
    border-radius: 8px;
    background: linear-gradient(90deg,#f0f0f0 25%,#e5e5e5 50%,#f0f0f0 75%);
    background-size: 600px 100%;
    animation: cs-shimmer 1.4s infinite linear;
  }

  /* Spinner */
  .cs-spinner {
    border: 3px solid #e5e7eb;
    border-top-color: var(--tc, #6366f1);
    border-radius: 50%;
    animation: cs-spin 0.8s linear infinite;
  }
`;

// ─── Logo Uploader ────────────────────────────────────────────────────────────
function LogoUploader({ value, onChange, companyName }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const processFile = (file) => {
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (JPG, PNG, WebP, SVG)");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError("Logo must be smaller than 3MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (file.type === "image/svg+xml") {
        onChange(e.target.result);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_H = 120,
          ratio = MAX_H / img.height;
        canvas.height = MAX_H;
        canvas.width = img.width * ratio;
        canvas
          .getContext("2d")
          .drawImage(img, 0, 0, canvas.width, canvas.height);
        onChange(canvas.toDataURL("image/png", 0.95));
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

  return (
    <div className="cs-fadein d-flex flex-column gap-3">
      {/* Preview */}
      <div
        className="d-flex align-items-center gap-4 p-3 rounded-3 border"
        style={{ background: "#fafafa" }}
      >
        <div
          className="d-flex align-items-center justify-content-center rounded-3 border flex-shrink-0 overflow-hidden bg-white"
          style={{ width: 140, height: 72, border: "1.5px solid #e5e7eb" }}
        >
          {value ? (
            <img
              src={value}
              alt="Logo"
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
              }}
            />
          ) : (
            <div className="text-center">
              <div
                className="fw-bold"
                style={{ fontSize: 26, color: "#d1d5db" }}
              >
                {companyName?.[0] || "?"}
              </div>
              <div className="text-muted" style={{ fontSize: 10 }}>
                No logo
              </div>
            </div>
          )}
        </div>
        <div className="flex-grow-1">
          <div
            className="fw-bold mb-1"
            style={{ fontSize: 15, color: "#111827" }}
          >
            {value ? "Logo uploaded" : "No logo yet"}
          </div>
          <div className="text-muted mb-2" style={{ fontSize: 13 }}>
            {value
              ? "Looking good! You can replace it anytime."
              : "Upload your company logo to personalise cards and the portal."}
          </div>
          {value && (
            <button
              className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1 fw-semibold"
              onClick={() => onChange("")}
            >
              <MdDelete size={13} /> Remove Logo
            </button>
          )}
        </div>
      </div>

      {/* Drop zone */}
      <div
        className={`cs-dropzone${dragging ? " drag" : ""}`}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onClick={() => inputRef.current.click()}
      >
        <div style={{ fontSize: 36, marginBottom: 10 }}>
          {dragging ? "📂" : "🖼️"}
        </div>
        <div
          className="fw-bold mb-1"
          style={{ fontSize: 14, color: "#374151" }}
        >
          {dragging ? "Drop your logo here" : "Click or drag logo here"}
        </div>
        <div className="text-muted" style={{ fontSize: 12 }}>
          PNG, JPG, WebP, SVG · Max 3MB
        </div>
      </div>

      {error && (
        <div
          className="d-flex align-items-center gap-2 rounded-2 px-3 py-2 fw-semibold"
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            fontSize: 13,
            color: "#b91c1c",
          }}
        >
          <MdClose size={14} /> {error}
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml,image/gif"
        onChange={(e) => {
          if (e.target.files[0]) processFile(e.target.files[0]);
        }}
        className="d-none"
      />
    </div>
  );
}

// ─── Department Manager ───────────────────────────────────────────────────────
function DepartmentManager({ departments, onChange }) {
  const [newDept, setNewDept] = useState("");

  const add = () => {
    const t = newDept.trim();
    if (!t) return;
    if (departments.includes(t)) {
      toast.error("Department already exists");
      return;
    }
    onChange([...departments, t]);
    setNewDept("");
  };
  const remove = (d) => onChange(departments.filter((x) => x !== d));

  return (
    <div className="cs-fadein">
      {/* Chips */}
      <div className="d-flex flex-wrap gap-2 mb-3" style={{ minHeight: 44 }}>
        {departments.length === 0 ? (
          <span
            className="text-muted fst-italic align-self-center"
            style={{ fontSize: 13 }}
          >
            No departments yet
          </span>
        ) : (
          departments.map((d) => (
            <div key={d} className="cs-chip">
              {d}
              <button
                type="button"
                className="cs-chip-x"
                onClick={() => remove(d)}
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add row */}
      <div className="d-flex gap-2">
        <input
          type="text"
          className="form-control cs-input"
          value={newDept}
          placeholder="Type department name and press Enter…"
          onChange={(e) => setNewDept(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
        />
        <button
          type="button"
          className="cs-dept-add d-flex align-items-center gap-1"
          onClick={add}
        >
          <MdAdd size={15} /> Add
        </button>
      </div>

      {departments.length > 0 && (
        <div
          className="d-flex align-items-center gap-2 mt-3 rounded-2 px-3 py-2 fw-semibold"
          style={{
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            fontSize: 12.5,
            color: "#15803d",
          }}
        >
          <MdCheckCircle size={15} />
          {departments.length} department{departments.length > 1 ? "s" : ""}{" "}
          configured
        </div>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function CompanySettingsPage() {
  const { company, fetchMe } = useAuthStore();
  const [form, setForm] = useState({
    logo: "",
    themeColor: "#1a56db",
    departments: [],
    address: "",
    website: "",
    phone: "",
    email: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState("logo");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/companies/mine");
        setForm({
          logo: data.company.logo || "",
          themeColor: data.company.themeColor || "#1a56db",
          departments: data.company.departments || [],
          address: data.company.address || "",
          website: data.company.website || "",
          phone: data.company.phone || "",
          email: data.company.email || "",
        });
      } catch {
        toast.error("Failed to load company settings");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/companies/mine", form);
      await fetchMe();
      toast.success("Settings saved!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));
  const tc = form.themeColor || "#1a56db";

  const NAV = [
    {
      id: "logo",
      label: "Company Logo",
      sub: "Upload & manage",
      Icon: MdImage,
    },
    {
      id: "theme",
      label: "Brand Color",
      sub: "Theme & accent",
      Icon: MdPalette,
    },
    {
      id: "depts",
      label: "Departments",
      sub: `${form.departments.length} configured`,
      Icon: MdAccountTree,
    },
    {
      id: "contact",
      label: "Company Info",
      sub: "Address & contact",
      Icon: MdInfo,
    },
  ];

  const PANEL_DESC = {
    logo: "Upload your company logo used across the portal and ID cards.",
    theme: "Set your theme — applied to buttons, badges, and cards.",
    depts: "Define departments shown in the employee creation form.",
    contact: "Contact details appear on employee ID cards and documents.",
  };

  if (loading)
    return (
      <Layout>
        <div
          className="d-flex justify-content-center p-5"
          style={{ "--tc": tc }}
        >
          <style>{STYLES}</style>
          <div className="cs-spinner" style={{ width: 38, height: 38 }} />
        </div>
      </Layout>
    );

  const activeNav = NAV.find((n) => n.id === activeSection);

  return (
    <Layout>
      <div className="cs-wrap" style={{ "--tc": tc }}>
        <style>{STYLES}</style>

        {/* ── Page header ── */}
        <div className="d-flex align-items-center gap-2 mb-4 cs-fadein">
          <div
            className="rounded flex-shrink-0"
            style={{
              width: 4,
              height: 26,
              background: `linear-gradient(180deg, ${tc}, ${tc}88)`,
            }}
          />
          <div>
            <h1
              className="fw-bold mb-0"
              style={{
                fontSize: 24,
                color: "#0f172a",
                letterSpacing: "-0.02em",
              }}
            >
              Company Settings
            </h1>
          </div>
        </div>

        {/* ── Sidebar + Content grid ── */}
        <div className="row g-3 align-items-start">
          {/* ── Sidebar ── */}
          <div className="col-md-3" style={{ position: "sticky", top: 88 }}>
            {/* Nav card */}
            <div
              className="rounded-3 p-3 mb-3"
              style={{
                background: `linear-gradient(160deg, ${tc} 0%, color-mix(in srgb, ${tc} 70%, #000) 100%)`,
                boxShadow: `0 8px 28px color-mix(in srgb, ${tc} 35%, transparent)`,
              }}
            >
              {/* Company identity */}
              <div
                className="d-flex align-items-center gap-2 pb-3 mb-2"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
              >
                <div
                  className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0 overflow-hidden"
                  style={{
                    width: 36,
                    height: 36,
                    background: "rgba(255,255,255,0.15)",
                  }}
                >
                  {form.logo ? (
                    <img
                      src={form.logo}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <span
                      className="fw-bold text-white"
                      style={{ fontSize: 15 }}
                    >
                      {company?.name?.[0]}
                    </span>
                  )}
                </div>
                <div className="overflow-hidden">
                  <div
                    className="fw-bold text-white text-truncate"
                    style={{ fontSize: 13 }}
                  >
                    {company?.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,0.55)",
                      marginTop: 1,
                    }}
                  >
                    Settings
                  </div>
                </div>
              </div>

              {/* Nav items */}
              {NAV.map(({ id, label, sub, Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`cs-nav-item${activeSection === id ? " active" : ""}`}
                  onClick={() => setActiveSection(id)}
                >
                  <div
                    className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
                    style={{
                      width: 32,
                      height: 32,
                      background:
                        activeSection === id
                          ? "rgba(255,255,255,0.2)"
                          : "rgba(255,255,255,0.08)",
                    }}
                  >
                    <Icon
                      size={15}
                      style={{
                        color:
                          activeSection === id
                            ? "#fff"
                            : "rgba(255,255,255,0.6)",
                      }}
                    />
                  </div>
                  <div>
                    <div
                      className="fw-semibold"
                      style={{
                        fontSize: 13,
                        color:
                          activeSection === id
                            ? "#fff"
                            : "rgba(255,255,255,0.7)",
                      }}
                    >
                      {label}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "rgba(255,255,255,0.4)",
                        marginTop: 1,
                      }}
                    >
                      {sub}
                    </div>
                  </div>
                  {activeSection === id && (
                    <div
                      className="ms-auto flex-shrink-0 rounded-circle"
                      style={{ width: 6, height: 6, background: "#fff" }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Live preview card */}
            <div
              className="bg-white border rounded-3 p-3"
              style={{ boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}
            >
              <div
                className="text-uppercase fw-bold text-secondary mb-3"
                style={{ fontSize: 10, letterSpacing: "0.08em" }}
              >
                Live Preview
              </div>
              {/* Mini navbar */}
              <div
                className="d-flex align-items-center gap-2 rounded-2 mb-2 p-2"
                style={{ background: tc }}
              >
                <div
                  className="d-flex align-items-center justify-content-center rounded-2 overflow-hidden flex-shrink-0"
                  style={{
                    width: 22,
                    height: 22,
                    background: "rgba(255,255,255,0.2)",
                  }}
                >
                  {form.logo ? (
                    <img
                      src={form.logo}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <span
                      className="fw-bold text-white"
                      style={{ fontSize: 10 }}
                    >
                      {company?.name?.[0]}
                    </span>
                  )}
                </div>
                <div className="fw-bold text-white" style={{ fontSize: 10 }}>
                  {company?.name}
                </div>
              </div>
              {/* Mini content */}
              <div className="d-flex flex-column gap-2">
                <div
                  className="rounded-2"
                  style={{
                    height: 8,
                    width: "70%",
                    background: `color-mix(in srgb, ${tc} 18%, #f3f4f6)`,
                  }}
                />
                <div
                  className="rounded-2 bg-light"
                  style={{ height: 8, width: "90%" }}
                />
                <div
                  className="rounded-2 bg-light"
                  style={{ height: 8, width: "60%" }}
                />
                <div
                  className="rounded-2 mt-1"
                  style={{
                    height: 24,
                    width: "50%",
                    background: tc,
                    boxShadow: `0 2px 8px color-mix(in srgb, ${tc} 40%, transparent)`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* ── Content panel ── */}
          <div className="col-md-9">
            <div
              className="bg-white border rounded-3 overflow-hidden"
              style={{ boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}
            >
              {/* Panel header */}
              <div className="d-flex align-items-center gap-3 px-4 py-3 border-bottom">
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{
                    width: 38,
                    height: 38,
                    background: `color-mix(in srgb, ${tc} 12%, #fff)`,
                  }}
                >
                  {activeNav && (
                    <activeNav.Icon size={18} style={{ color: tc }} />
                  )}
                </div>
                <div>
                  <div
                    className="fw-bold"
                    style={{ fontSize: 16, color: "#0f172a" }}
                  >
                    {activeNav?.label}
                  </div>
                  <div
                    className="text-muted"
                    style={{ fontSize: 12.5, marginTop: 1 }}
                  >
                    {PANEL_DESC[activeSection]}
                  </div>
                </div>
              </div>

              {/* Panel body */}
              <div className="p-4">
                {/* ══ LOGO ══ */}
                {activeSection === "logo" && (
                  <LogoUploader
                    value={form.logo}
                    onChange={(v) => set("logo", v)}
                    companyName={company?.name}
                  />
                )}

                {/* ══ THEME ══ */}
                {activeSection === "theme" && (
                  <div className="cs-fadein d-flex flex-column gap-4">
                    {/* Presets */}
                    <div>
                      <div
                        className="fw-bold mb-3"
                        style={{ fontSize: 13, color: "#374151" }}
                      >
                        Preset Colors
                      </div>
                      <div className="d-flex flex-wrap gap-2">
                        {THEME_COLORS.map((c) => (
                          <button
                            key={c.hex}
                            type="button"
                            title={c.name}
                            className={`cs-swatch${form.themeColor === c.hex ? " picked" : ""}`}
                            style={{
                              background: c.hex,
                              boxShadow:
                                form.themeColor === c.hex
                                  ? `0 0 0 3px #fff, 0 0 0 5px ${c.hex}`
                                  : "0 2px 6px rgba(0,0,0,0.15)",
                            }}
                            onClick={() => set("themeColor", c.hex)}
                          >
                            {form.themeColor === c.hex && (
                              <MdCheck size={16} style={{ color: "#fff" }} />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom picker */}
                    <div
                      className="rounded-3 p-4 border"
                      style={{ background: "#fafafa" }}
                    >
                      <div
                        className="fw-bold mb-3"
                        style={{ fontSize: 13, color: "#374151" }}
                      >
                        Custom Color
                      </div>
                      <div className="d-flex align-items-center flex-wrap gap-4">
                        <input
                          type="color"
                          value={form.themeColor}
                          onChange={(e) => set("themeColor", e.target.value)}
                          className="border-0 rounded-3 p-1 bg-white"
                          style={{
                            width: 52,
                            height: 52,
                            cursor: "pointer",
                            boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                          }}
                        />
                        <div>
                          <div
                            className="fw-bold"
                            style={{ fontSize: 14, color: "#0f172a" }}
                          >
                            Click to open colour picker
                          </div>
                          <div
                            className="text-muted mt-1"
                            style={{ fontSize: 12 }}
                          >
                            Any hex color supported
                          </div>
                          <code
                            className="d-inline-block mt-2 px-2 py-1 rounded-2 fw-semibold"
                            style={{
                              background: "#f3f4f6",
                              fontSize: 12,
                              color: "#374151",
                            }}
                          >
                            {form.themeColor}
                          </code>
                        </div>
                        {/* Button preview */}
                        <div className="ms-auto text-center">
                          <div
                            className="text-muted mb-2"
                            style={{ fontSize: 11 }}
                          >
                            Preview
                          </div>
                          <div
                            className="fw-bold text-white rounded-2 px-4 py-2"
                            style={{
                              background: tc,
                              fontSize: 13,
                              boxShadow: `0 3px 12px color-mix(in srgb, ${tc} 45%, transparent)`,
                            }}
                          >
                            Sample Button
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ══ DEPARTMENTS ══ */}
                {activeSection === "depts" && (
                  <DepartmentManager
                    departments={form.departments}
                    onChange={(v) => set("departments", v)}
                  />
                )}

                {/* ══ CONTACT ══ */}
                {activeSection === "contact" && (
                  <div className="cs-fadein d-flex flex-column gap-3">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label
                          className="form-label fw-semibold mb-1"
                          style={{ fontSize: 13, color: "#374151" }}
                        >
                          Phone
                        </label>
                        <input
                          className="form-control cs-input"
                          value={form.phone}
                          placeholder="+92-21-1234567"
                          onChange={(e) => set("phone", e.target.value)}
                        />
                      </div>
                      <div className="col-md-6">
                        <label
                          className="form-label fw-semibold mb-1"
                          style={{ fontSize: 13, color: "#374151" }}
                        >
                          HR Email
                        </label>
                        <input
                          type="email"
                          className="form-control cs-input"
                          value={form.email}
                          placeholder="hr@company.com"
                          onChange={(e) => set("email", e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        className="form-label fw-semibold mb-1"
                        style={{ fontSize: 13, color: "#374151" }}
                      >
                        Website
                      </label>
                      <input
                        className="form-control cs-input"
                        value={form.website}
                        placeholder="https://yourcompany.com"
                        onChange={(e) => set("website", e.target.value)}
                      />
                    </div>
                    <div>
                      <label
                        className="form-label fw-semibold mb-1"
                        style={{ fontSize: 13, color: "#374151" }}
                      >
                        Address
                      </label>
                      <textarea
                        rows={3}
                        className="form-control cs-input"
                        style={{ resize: "vertical" }}
                        value={form.address}
                        placeholder="123 Business Park, Karachi, Pakistan"
                        onChange={(e) => set("address", e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* ── Save footer ── */}
              <div
                className="d-flex align-items-center justify-content-between px-4 py-3 border-top"
                style={{ background: "#fafafa" }}
              >
                <small className="text-muted">
                  Changes apply immediately across the portal after saving.
                </small>
                <button
                  type="button"
                  className="cs-btn-save"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span
                        className="cs-spinner d-inline-block"
                        style={{ width: 16, height: 16, borderWidth: 2 }}
                      />
                      Saving…
                    </>
                  ) : (
                    <>
                      <MdSave size={14} /> Save Settings
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
