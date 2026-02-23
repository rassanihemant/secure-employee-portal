import React, { useState, useEffect, useRef, useCallback } from "react";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import Layout from "../components/Layout";
import toast from "react-hot-toast";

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
        const MAX_H = 120;
        const ratio = MAX_H / img.height;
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
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  return (
    <div>
      <div
        style={{
          background: "#f8faff",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          padding: 24,
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            width: 160,
            height: 80,
            background: "white",
            borderRadius: 10,
            border: "2px dashed #e2e8f0",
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
              <div style={{ fontSize: 28, fontWeight: 800, color: "#94a3b8" }}>
                {companyName?.[0] || "?"}
              </div>
              <div style={{ fontSize: 10, color: "#cbd5e1", marginTop: 2 }}>
                No logo
              </div>
            </div>
          )}
        </div>
        <div>
          <div
            style={{
              fontWeight: 700,
              fontSize: 15,
              color: "#0f172a",
              marginBottom: 4,
            }}
          >
            {value ? "✅ Logo uploaded" : "📭 No logo yet"}
          </div>
          <div style={{ fontSize: 13, color: "#64748b", marginBottom: 12 }}>
            {value
              ? "Your logo is saved locally in MongoDB on your PC."
              : "Upload your company logo. It will be saved locally — no internet needed."}
          </div>
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
              }}
              style={{
                padding: "6px 14px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                color: "#ef4444",
                cursor: "pointer",
              }}
            >
              🗑️ Remove Logo
            </button>
          )}
        </div>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onClick={() => inputRef.current.click()}
        style={{
          border: `2px dashed ${dragging ? "#1a56db" : error ? "#ef4444" : "#cbd5e1"}`,
          borderRadius: 14,
          padding: "32px 20px",
          textAlign: "center",
          cursor: "pointer",
          background: dragging ? "#eff6ff" : "#f8faff",
          transition: "all 0.2s",
        }}
      >
        <div style={{ fontSize: 40, marginBottom: 12 }}>
          {dragging ? "📂" : "🖼️"}
        </div>
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "#374151",
            marginBottom: 6,
          }}
        >
          {dragging
            ? "Drop your logo here"
            : "Click or drag your logo file here"}
        </div>
        <div style={{ fontSize: 13, color: "#94a3b8" }}>
          PNG, JPG, WebP, SVG supported · Max 3MB
        </div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
          💾 Saved directly to your PC's MongoDB — works 100% offline
        </div>
      </div>

      {error && (
        <div
          style={{
            marginTop: 10,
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

function DepartmentManager({ departments, onChange }) {
  const [newDept, setNewDept] = useState("");

  const add = () => {
    const trimmed = newDept.trim();
    if (!trimmed) return;
    if (departments.includes(trimmed)) {
      toast.error("Department already exists");
      return;
    }
    onChange([...departments, trimmed]);
    setNewDept("");
  };

  const remove = (dept) => {
    onChange(departments.filter((d) => d !== dept));
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 14,
          minHeight: 40,
        }}
      >
        {departments.length === 0 && (
          <span style={{ fontSize: 13, color: "#94a3b8", fontStyle: "italic" }}>
            No departments added yet
          </span>
        )}
        {departments.map((dept) => (
          <div
            key={dept}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 14px",
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 600,
              color: "#1d4ed8",
            }}
          >
            {dept}
            <button
              type="button"
              onClick={() => remove(dept)}
              style={{
                background: "none",
                border: "none",
                color: "#93c5fd",
                cursor: "pointer",
                fontSize: 16,
                lineHeight: 1,
                padding: 0,
                display: "flex",
                alignItems: "center",
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          type="text"
          value={newDept}
          onChange={(e) => setNewDept(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="Type department name and press Enter"
          style={{
            flex: 1,
            padding: "10px 14px",
            border: "2px solid #e2e8f0",
            borderRadius: 10,
            fontSize: 14,
            outline: "none",
            background: "#f8faff",
          }}
        />
        <button
          type="button"
          onClick={add}
          style={{
            padding: "10px 20px",
            background: "#1a56db",
            color: "white",
            border: "none",
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          + Add
        </button>
      </div>
    </div>
  );
}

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
    const fetchCompany = async () => {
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
    };
    fetchCompany();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/companies/mine", form);
      await fetchMe();
      toast.success("Company settings saved! 🎉");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const set = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const sections = [
    { id: "logo", label: "🖼️  Logo", desc: "Upload company logo" },
    { id: "theme", label: "🎨  Theme", desc: "Brand color" },
    { id: "depts", label: "🏢  Departments", desc: "Manage departments" },
    { id: "contact", label: "📞  Contact", desc: "Company info" },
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
  };

  const themeColor = form.themeColor || "#1a56db";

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
        <div style={{ marginBottom: 32 }}>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#0f172a",
              marginBottom: 6,
            }}
          >
            Company Settings
          </h1>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "220px 1fr",
            gap: 24,
            alignItems: "start",
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 16,
              padding: 8,
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              position: "sticky",
              top: 90,
            }}
          >
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSection(s.id)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  marginBottom: 2,
                  background:
                    activeSection === s.id ? `${themeColor}12` : "transparent",
                  borderLeft:
                    activeSection === s.id
                      ? `3px solid ${themeColor}`
                      : "3px solid transparent",
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: activeSection === s.id ? themeColor : "#374151",
                  }}
                >
                  {s.label}
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                  {s.desc}
                </div>
              </button>
            ))}

            <div
              style={{
                margin: "12px 4px 4px",
                padding: 14,
                background: "#f8faff",
                borderRadius: 10,
                border: "1px solid #e2e8f0",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  marginBottom: 10,
                }}
              >
                Live Preview
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: themeColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    flexShrink: 0,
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
                      style={{ color: "white", fontWeight: 800, fontSize: 14 }}
                    >
                      {company?.name?.[0]}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#0f172a",
                    lineHeight: 1.3,
                  }}
                >
                  {company?.name}
                </div>
              </div>
              <div
                style={{
                  height: 6,
                  borderRadius: 3,
                  background: themeColor,
                  marginBottom: 6,
                }}
              />
              <div style={{ display: "flex", gap: 4 }}>
                <div
                  style={{
                    flex: 1,
                    height: 20,
                    borderRadius: 4,
                    background: `${themeColor}20`,
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    height: 20,
                    borderRadius: 4,
                    background: "#f1f5f9",
                  }}
                />
              </div>
            </div>
          </div>

          <div
            style={{
              background: "white",
              borderRadius: 16,
              padding: 36,
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            }}
          >
            {activeSection === "logo" && (
              <div>
                <SectionTitle icon="🖼️" title="Company Logo" />
                <LogoUploader
                  value={form.logo}
                  onChange={(val) => set("logo", val)}
                  companyName={company?.name}
                />
              </div>
            )}

            {activeSection === "theme" && (
              <div>
                <SectionTitle
                  icon="🎨"
                  title="Brand Color"
                  desc="Choose your company's primary color. This affects the navbar, cards, buttons, and employee card theme."
                />

                <div style={{ marginBottom: 28 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#374151",
                      marginBottom: 12,
                    }}
                  >
                    Quick Presets
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {THEME_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => set("themeColor", c.hex)}
                        title={c.name}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          background: c.hex,
                          border: "none",
                          cursor: "pointer",
                          outline:
                            form.themeColor === c.hex
                              ? `3px solid ${c.hex}`
                              : "3px solid transparent",
                          outlineOffset: 2,
                          boxShadow:
                            form.themeColor === c.hex
                              ? `0 0 0 2px white, 0 0 0 4px ${c.hex}`
                              : "0 2px 6px rgba(0,0,0,0.15)",
                          transform:
                            form.themeColor === c.hex
                              ? "scale(1.15)"
                              : "scale(1)",
                          transition: "all 0.15s",
                          position: "relative",
                        }}
                      >
                        {form.themeColor === c.hex && (
                          <span
                            style={{
                              color: "white",
                              fontSize: 18,
                              fontWeight: 800,
                            }}
                          >
                            ✓
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#374151",
                      marginBottom: 12,
                    }}
                  >
                    Custom Color
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 14 }}
                  >
                    <input
                      type="color"
                      value={form.themeColor}
                      onChange={(e) => set("themeColor", e.target.value)}
                      style={{
                        width: 56,
                        height: 56,
                        border: "none",
                        borderRadius: 12,
                        cursor: "pointer",
                        padding: 4,
                        background: "white",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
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
                        Pick any color
                      </div>
                      <div style={{ fontSize: 13, color: "#64748b" }}>
                        Click the color box to open color picker
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#94a3b8",
                          fontFamily: "Space Mono, monospace",
                          marginTop: 4,
                        }}
                      >
                        {form.themeColor}
                      </div>
                    </div>
                    <div style={{ marginLeft: "auto" }}>
                      <div
                        style={{
                          fontSize: 11,
                          color: "#94a3b8",
                          marginBottom: 6,
                          textAlign: "center",
                        }}
                      >
                        Button preview
                      </div>
                      <div
                        style={{
                          padding: "10px 20px",
                          background: form.themeColor,
                          color: "white",
                          borderRadius: 10,
                          fontWeight: 700,
                          fontSize: 13,
                          boxShadow: `0 4px 12px ${form.themeColor}50`,
                        }}
                      >
                        Sample Button
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === "depts" && (
              <div>
                <SectionTitle
                  icon="🏢"
                  title="Departments"
                  desc="Add or remove departments. These appear in the employee creation form dropdown."
                />
                <DepartmentManager
                  departments={form.departments}
                  onChange={(val) => set("departments", val)}
                />
                {form.departments.length > 0 && (
                  <div
                    style={{
                      marginTop: 20,
                      padding: 14,
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: 10,
                      fontSize: 13,
                      color: "#15803d",
                    }}
                  >
                    ✅ {form.departments.length} department
                    {form.departments.length > 1 ? "s" : ""} configured
                  </div>
                )}
              </div>
            )}

            {activeSection === "contact" && (
              <div>
                <SectionTitle
                  icon="📞"
                  title="Company Information"
                  desc="These details appear on employee cards and official documents."
                />
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 18 }}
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
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#374151",
                          display: "block",
                          marginBottom: 6,
                        }}
                      >
                        Phone
                      </label>
                      <input
                        style={inputStyle}
                        value={form.phone}
                        onChange={(e) => set("phone", e.target.value)}
                        placeholder="+92-21-1234567"
                      />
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
                        HR Email
                      </label>
                      <input
                        type="email"
                        style={inputStyle}
                        value={form.email}
                        onChange={(e) => set("email", e.target.value)}
                        placeholder="hr@company.com"
                      />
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
                      Website
                    </label>
                    <input
                      style={inputStyle}
                      value={form.website}
                      onChange={(e) => set("website", e.target.value)}
                      placeholder="https://yourcompany.com"
                    />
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
                      Address
                    </label>
                    <textarea
                      rows={3}
                      style={{ ...inputStyle, resize: "vertical" }}
                      value={form.address}
                      onChange={(e) => set("address", e.target.value)}
                      placeholder="123 Business Park, Karachi, Pakistan"
                    />
                  </div>
                </div>
              </div>
            )}

            <div
              style={{
                marginTop: 36,
                paddingTop: 24,
                borderTop: "2px solid #f1f5f9",
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                gap: 16,
              }}
            >
              <span style={{ fontSize: 13, color: "#94a3b8" }}>
                💾 Saved to your local PC MongoDB
              </span>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                style={{
                  padding: "12px 32px",
                  background: `linear-gradient(135deg, ${themeColor}, ${themeColor}cc)`,
                  color: "white",
                  border: "none",
                  borderRadius: 12,
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.7 : 1,
                  boxShadow: `0 4px 16px ${themeColor}40`,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {saving ? (
                  <>
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        border: "2px solid rgba(255,255,255,0.4)",
                        borderTopColor: "white",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                        display: "inline-block",
                      }}
                    />
                    Saving...
                  </>
                ) : (
                  "✅ Save Settings"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function SectionTitle({ icon, title, desc }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 6,
        }}
      >
        <span style={{ fontSize: 22 }}>{icon}</span>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
          {title}
        </h2>
      </div>
      <p style={{ fontSize: 14, color: "#64748b", paddingLeft: 32 }}>{desc}</p>
      <div style={{ height: 2, background: "#f1f5f9", marginTop: 16 }} />
    </div>
  );
}
