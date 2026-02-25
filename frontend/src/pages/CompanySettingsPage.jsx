import React, { useState, useEffect, useRef, useCallback } from "react";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import toast from "react-hot-toast";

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

// ─── Global styles ────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  .cs-wrap * { font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif; box-sizing: border-box; }

  @keyframes cs-fadein  { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes cs-spin    { to { transform: rotate(360deg); } }
  @keyframes cs-shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  @keyframes cs-pop { 0%{transform:scale(0.95);opacity:0} 100%{transform:scale(1);opacity:1} }

  /* Input */
  .cs-input {
    width: 100%; padding: 10px 14px;
    border: 1.5px solid #e5e7eb; border-radius: 9px;
    font-size: 14px; font-family: inherit; outline: none;
    background: #fff; color: #111827;
    transition: border-color 0.18s, box-shadow 0.18s;
  }
  .cs-input:focus {
    border-color: var(--tc, #6366f1);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--tc, #6366f1) 14%, transparent);
  }

  /* Nav item */
  .cs-nav-item {
    display: flex; align-items: center; gap: 11px;
    padding: 11px 14px; border-radius: 10px; border: none;
    background: transparent; cursor: pointer; width: 100%;
    text-align: left; transition: all 0.16s ease;
    font-family: inherit;
  }
  .cs-nav-item:hover { background: rgba(255,255,255,0.06); }
  .cs-nav-item.active {
    background: rgba(255,255,255,0.12);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1);
  }

  /* Color swatch */
  .cs-swatch {
    width: 40px; height: 40px; border-radius: 10px;
    border: none; cursor: pointer;
    transition: transform 0.15s, box-shadow 0.15s;
    position: relative; display: flex; align-items: center; justify-content: center;
  }
  .cs-swatch:hover  { transform: scale(1.1); }
  .cs-swatch.picked { transform: scale(1.15); }

  /* Dept chip */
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
    transition: color 0.12s;
    font-family: inherit;
  }
  .cs-chip-x:hover { color: var(--tc, #6366f1); }

  /* Buttons */
  .cs-btn-save {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 11px 32px; border-radius: 10px; border: none;
    font-size: 14px; font-weight: 700; font-family: inherit;
    background: var(--tc, #6366f1); color: #fff; cursor: pointer;
    box-shadow: 0 3px 14px color-mix(in srgb, var(--tc, #6366f1) 40%, transparent);
    transition: all 0.2s ease;
  }
  .cs-btn-save:hover:not(:disabled) {
    filter: brightness(1.08);
    transform: translateY(-1px);
    box-shadow: 0 5px 20px color-mix(in srgb, var(--tc, #6366f1) 50%, transparent);
  }
  .cs-btn-save:disabled { opacity: 0.6; cursor: not-allowed; }

  .cs-btn-ghost {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 16px; border-radius: 8px;
    font-size: 13px; font-weight: 600; font-family: inherit;
    background: #f3f4f6; color: #4b5563; border: none; cursor: pointer;
    transition: background 0.15s;
  }
  .cs-btn-ghost:hover { background: #e5e7eb; }

  .cs-btn-danger {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 7px 14px; border-radius: 8px;
    font-size: 12px; font-weight: 600; font-family: inherit;
    background: #fef2f2; color: #ef4444;
    border: 1px solid #fecaca; cursor: pointer;
    transition: background 0.15s;
  }
  .cs-btn-danger:hover { background: #fee2e2; }

  /* Drop zone */
  .cs-dropzone {
    border: 2px dashed #d1d5db; border-radius: 12px;
    padding: 28px 20px; text-align: center; cursor: pointer;
    transition: all 0.2s;
  }
  .cs-dropzone:hover, .cs-dropzone.drag { border-color: var(--tc, #6366f1); background: color-mix(in srgb, var(--tc,#6366f1) 4%, #fff); }

  /* Upload zone add dept */
  .cs-dept-input {
    flex: 1; padding: 10px 14px;
    border: 1.5px solid #e5e7eb; border-radius: 9px;
    font-size: 14px; font-family: inherit; outline: none;
    background: #fff; color: #111827; transition: border-color 0.18s, box-shadow 0.18s;
  }
  .cs-dept-input:focus {
    border-color: var(--tc, #6366f1);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--tc, #6366f1) 12%, transparent);
  }
  .cs-dept-add {
    padding: 10px 20px; border-radius: 9px; border: none;
    background: var(--tc, #6366f1); color: #fff;
    font-size: 13px; font-weight: 700; font-family: inherit; cursor: pointer;
    transition: all 0.16s;
  }
  .cs-dept-add:hover { filter: brightness(1.08); }

  /* Section fade */
  .cs-section { animation: cs-fadein 0.22s ease-out; }

  /* Skeleton */
  .cs-skeleton {
    border-radius: 8px;
    background: linear-gradient(90deg, #f0f0f0 25%, #e5e5e5 50%, #f0f0f0 75%);
    background-size: 600px 100%;
    animation: cs-shimmer 1.4s infinite linear;
  }
`;

// ─── Logo Uploader ────────────────────────────────────────────────────────────
function LogoUploader({ value, onChange, companyName, tc }) {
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
    <div
      className="cs-section"
      style={{ display: "flex", flexDirection: "column", gap: 16 }}
    >
      {/* Current logo preview */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: 20,
          background: "#fafafa",
          border: "1px solid #f0f0f0",
          borderRadius: 12,
        }}
      >
        <div
          style={{
            width: 140,
            height: 72,
            background: "#fff",
            borderRadius: 10,
            border: "1.5px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            flexShrink: 0,
          }}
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
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: "#d1d5db" }}>
                {companyName?.[0] || "?"}
              </div>
              <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>
                No logo
              </div>
            </div>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: 15,
              color: "#111827",
              marginBottom: 4,
            }}
          >
            {value ? "Logo uploaded" : "No logo yet"}
          </div>
          <div
            style={{
              fontSize: 13,
              color: "#6b7280",
              marginBottom: value ? 12 : 0,
            }}
          >
            {value
              ? "Looking good! You can replace it anytime."
              : "Upload your company logo to personalise cards and the portal."}
          </div>
          {value && (
            <button className="cs-btn-danger" onClick={() => onChange("")}>
              <TrashIcon size={12} /> Remove Logo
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
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "#374151",
            marginBottom: 4,
          }}
        >
          {dragging ? "Drop your logo here" : "Click or drag logo here"}
        </div>
        <div style={{ fontSize: 12, color: "#9ca3af" }}>
          PNG, JPG, WebP, SVG · Max 3MB
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: "10px 14px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 8,
            fontSize: 13,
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
        accept="image/jpeg,image/png,image/webp,image/svg+xml,image/gif"
        onChange={(e) => {
          if (e.target.files[0]) processFile(e.target.files[0]);
        }}
        style={{ display: "none" }}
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
    <div className="cs-section">
      {/* Chips */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 16,
          minHeight: 44,
        }}
      >
        {departments.length === 0 ? (
          <span
            style={{
              fontSize: 13,
              color: "#9ca3af",
              fontStyle: "italic",
              alignSelf: "center",
            }}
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
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="cs-dept-input"
          type="text"
          value={newDept}
          placeholder="Type department name and press Enter…"
          onChange={(e) => setNewDept(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
        />
        <button type="button" className="cs-dept-add" onClick={add}>
          + Add
        </button>
      </div>

      {departments.length > 0 && (
        <div
          style={{
            marginTop: 14,
            padding: "9px 14px",
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: 8,
            fontSize: 12.5,
            color: "#15803d",
            fontWeight: 600,
          }}
        >
          ✓ {departments.length} department{departments.length > 1 ? "s" : ""}{" "}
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
      icon: <ImageIcon />,
    },
    {
      id: "theme",
      label: "Brand Color",
      sub: "Theme & accent",
      icon: <PaletteIcon />,
    },
    {
      id: "depts",
      label: "Departments",
      sub: `${form.departments.length} configured`,
      icon: <OrgIcon />,
    },
    {
      id: "contact",
      label: "Company Info",
      sub: "Address & contact",
      icon: <InfoIcon />,
    },
  ];

  if (loading)
    return (
      <Layout>
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <div
            style={{
              width: 38,
              height: 38,
              border: "3px solid #e5e7eb",
              borderTopColor: tc,
              borderRadius: "50%",
              animation: "cs-spin 0.8s linear infinite",
            }}
          />
        </div>
      </Layout>
    );

  return (
    <Layout>
      <div className="cs-wrap" style={{ "--tc": tc }}>
        <style>{STYLES}</style>

        {/* ── Page header ─────────────────────────────────────────── */}
        <div
          style={{ marginBottom: 28, animation: "cs-fadein 0.22s ease-out" }}
        >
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
                height: 26,
                borderRadius: 4,
                background: `linear-gradient(180deg, ${tc}, ${tc}88)`,
              }}
            />
            <h1
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: "#0f172a",
                margin: 0,
                letterSpacing: "-0.02em",
              }}
            >
              Company Settings
            </h1>
          </div>
          <p
            style={{
              color: "#6b7280",
              fontSize: 13.5,
              margin: 0,
              paddingLeft: 14,
            }}
          ></p>
        </div>

        {/* ── Layout: sidebar + content ────────────────────────────── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "230px 1fr",
            gap: 20,
            alignItems: "start",
          }}
        >
          {/* ── Sidebar ─────────────────────────────────────────────── */}
          <div
            style={{
              position: "sticky",
              top: 88,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {/* Nav card */}
            <div
              style={{
                background: `linear-gradient(160deg, ${tc} 0%, color-mix(in srgb, ${tc} 70%, #000) 100%)`,
                borderRadius: 16,
                padding: "16px 10px",
                boxShadow: `0 8px 28px color-mix(in srgb, ${tc} 35%, transparent)`,
              }}
            >
              {/* Company identity */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "0 6px 14px",
                  borderBottom: "1px solid rgba(255,255,255,0.1)",
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: "rgba(255,255,255,0.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    overflow: "hidden",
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
                      style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}
                    >
                      {company?.name?.[0]}
                    </span>
                  )}
                </div>
                <div style={{ overflow: "hidden" }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#fff",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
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
              {NAV.map(({ id, label, sub, icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`cs-nav-item${activeSection === id ? " active" : ""}`}
                  onClick={() => setActiveSection(id)}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      flexShrink: 0,
                      background:
                        activeSection === id
                          ? "rgba(255,255,255,0.2)"
                          : "rgba(255,255,255,0.08)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {React.cloneElement(icon, {
                      size: 15,
                      color:
                        activeSection === id ? "#fff" : "rgba(255,255,255,0.6)",
                    })}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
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
                      style={{
                        marginLeft: "auto",
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "#fff",
                        flexShrink: 0,
                      }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Live preview card */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #f0f0f0",
                borderRadius: 14,
                padding: 16,
                boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#9ca3af",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: 12,
                }}
              >
                Live Preview
              </div>
              {/* Mini navbar mock */}
              <div
                style={{
                  background: tc,
                  borderRadius: 8,
                  padding: "8px 10px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 5,
                    background: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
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
                      style={{ color: "#fff", fontSize: 10, fontWeight: 800 }}
                    >
                      {company?.name?.[0]}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#fff" }}>
                  {company?.name}
                </div>
              </div>
              {/* Mini content mock */}
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <div
                  style={{
                    height: 8,
                    borderRadius: 4,
                    background: `color-mix(in srgb, ${tc} 18%, #f3f4f6)`,
                    width: "70%",
                  }}
                />
                <div
                  style={{
                    height: 8,
                    borderRadius: 4,
                    background: "#f3f4f6",
                    width: "90%",
                  }}
                />
                <div
                  style={{
                    height: 8,
                    borderRadius: 4,
                    background: "#f3f4f6",
                    width: "60%",
                  }}
                />
                <div
                  style={{
                    marginTop: 4,
                    height: 24,
                    borderRadius: 6,
                    background: tc,
                    width: "50%",
                    boxShadow: `0 2px 8px color-mix(in srgb, ${tc} 40%, transparent)`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* ── Content panel ────────────────────────────────────────── */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #f0f0f0",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
            }}
          >
            {/* Panel header */}
            <div
              style={{
                padding: "20px 28px",
                borderBottom: "1px solid #f3f4f6",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  flexShrink: 0,
                  background: `color-mix(in srgb, ${tc} 12%, #fff)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {React.cloneElement(
                  NAV.find((n) => n.id === activeSection)?.icon || <InfoIcon />,
                  { size: 18, color: tc },
                )}
              </div>
              <div>
                <div
                  style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}
                >
                  {NAV.find((n) => n.id === activeSection)?.label}
                </div>
                <div style={{ fontSize: 12.5, color: "#6b7280", marginTop: 1 }}>
                  {activeSection === "logo" &&
                    "Upload your company logo used across the portal and ID cards."}
                  {activeSection === "theme" &&
                    "Set your theme — applied to buttons, badges, and cards."}
                  {activeSection === "depts" &&
                    "Define departments shown in the employee creation form."}
                  {activeSection === "contact" &&
                    "Contact details appear on employee ID cards and documents."}
                </div>
              </div>
            </div>

            {/* Panel body */}
            <div style={{ padding: "28px 28px 24px" }}>
              {/* ══ LOGO ══════════════════════════════════════════════ */}
              {activeSection === "logo" && (
                <LogoUploader
                  value={form.logo}
                  onChange={(v) => set("logo", v)}
                  companyName={company?.name}
                  tc={tc}
                />
              )}

              {/* ══ THEME ════════════════════════════════════════════ */}
              {activeSection === "theme" && (
                <div
                  className="cs-section"
                  style={{ display: "flex", flexDirection: "column", gap: 28 }}
                >
                  {/* Presets */}
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#374151",
                        marginBottom: 14,
                      }}
                    >
                      Preset Colors
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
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
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#fff"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom picker */}
                  <div
                    style={{
                      padding: 20,
                      background: "#fafafa",
                      border: "1px solid #f0f0f0",
                      borderRadius: 12,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#374151",
                        marginBottom: 14,
                      }}
                    >
                      Custom Color
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                        flexWrap: "wrap",
                      }}
                    >
                      <input
                        type="color"
                        value={form.themeColor}
                        onChange={(e) => set("themeColor", e.target.value)}
                        style={{
                          width: 52,
                          height: 52,
                          border: "none",
                          borderRadius: 10,
                          cursor: "pointer",
                          padding: 4,
                          background: "#fff",
                          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                        }}
                      />
                      <div>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#0f172a",
                          }}
                        >
                          Click to open colour picker
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "#6b7280",
                            marginTop: 2,
                          }}
                        >
                          Any hex color supported
                        </div>
                        <div
                          style={{
                            marginTop: 6,
                            display: "inline-block",
                            padding: "3px 10px",
                            background: "#f3f4f6",
                            borderRadius: 6,
                            fontSize: 12,
                            fontFamily: "'Courier New', monospace",
                            fontWeight: 600,
                            color: "#374151",
                          }}
                        >
                          {form.themeColor}
                        </div>
                      </div>
                      {/* Button preview */}
                      <div style={{ marginLeft: "auto" }}>
                        <div
                          style={{
                            fontSize: 11,
                            color: "#9ca3af",
                            marginBottom: 6,
                            textAlign: "center",
                          }}
                        >
                          Preview
                        </div>
                        <div
                          style={{
                            padding: "10px 20px",
                            background: tc,
                            color: "#fff",
                            borderRadius: 9,
                            fontWeight: 700,
                            fontSize: 13,
                            textAlign: "center",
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

              {/* ══ DEPARTMENTS ══════════════════════════════════════ */}
              {activeSection === "depts" && (
                <DepartmentManager
                  departments={form.departments}
                  onChange={(v) => set("departments", v)}
                />
              )}

              {/* ══ CONTACT ══════════════════════════════════════════ */}
              {activeSection === "contact" && (
                <div
                  className="cs-section"
                  style={{ display: "flex", flexDirection: "column", gap: 20 }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 16,
                    }}
                  >
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#374151",
                          marginBottom: 6,
                        }}
                      >
                        Phone
                      </label>
                      <input
                        className="cs-input"
                        value={form.phone}
                        placeholder="+92-21-1234567"
                        onChange={(e) => set("phone", e.target.value)}
                      />
                    </div>
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#374151",
                          marginBottom: 6,
                        }}
                      >
                        HR Email
                      </label>
                      <input
                        type="email"
                        className="cs-input"
                        value={form.email}
                        placeholder="hr@company.com"
                        onChange={(e) => set("email", e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#374151",
                        marginBottom: 6,
                      }}
                    >
                      Website
                    </label>
                    <input
                      className="cs-input"
                      value={form.website}
                      placeholder="https://yourcompany.com"
                      onChange={(e) => set("website", e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#374151",
                        marginBottom: 6,
                      }}
                    >
                      Address
                    </label>
                    <textarea
                      rows={3}
                      className="cs-input"
                      style={{ resize: "vertical" }}
                      value={form.address}
                      placeholder="123 Business Park, Karachi, Pakistan"
                      onChange={(e) => set("address", e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ── Save footer ────────────────────────────────────────── */}
            <div
              style={{
                padding: "16px 28px",
                borderTop: "1px solid #f3f4f6",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "#fafafa",
              }}
            >
              <span style={{ fontSize: 12.5, color: "#9ca3af" }}>
                Changes apply immediately across the portal after saving.
              </span>
              <button
                type="button"
                className="cs-btn-save"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        border: "2px solid rgba(255,255,255,0.35)",
                        borderTopColor: "#fff",
                        borderRadius: "50%",
                        animation: "cs-spin 0.8s linear infinite",
                      }}
                    />
                    Saving…
                  </>
                ) : (
                  <>
                    <SaveIcon size={14} /> Save Settings
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const ic = (size, color, children) => (
  <svg
    width={size || 18}
    height={size || 18}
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
const ImageIcon = ({ size, color }) =>
  ic(
    size,
    color,
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </>,
  );
const PaletteIcon = ({ size, color }) =>
  ic(
    size,
    color,
    <>
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </>,
  );
const OrgIcon = ({ size, color }) =>
  ic(
    size,
    color,
    <>
      <rect x="2" y="7" width="6" height="14" rx="1" />
      <rect x="9" y="2" width="6" height="19" rx="1" />
      <rect x="16" y="11" width="6" height="10" rx="1" />
    </>,
  );
const InfoIcon = ({ size, color }) =>
  ic(
    size,
    color,
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </>,
  );
const SaveIcon = ({ size, color }) =>
  ic(
    size,
    color,
    <>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </>,
  );
const TrashIcon = ({ size, color }) =>
  ic(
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
