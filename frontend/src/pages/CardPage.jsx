import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({ baseURL: "/api" });

export default function CardPage() {
  const { companySlug, employeeId } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cardSide, setCardSide] = useState("front");
  const [emailLoading, setEmailLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const cardRef = useRef(null);

  const themeColor = employee?.company?.themeColor || "#1a3a6b";
  const accentColor = employee?.company?.accentColor || "#c9a84c";
  const companyLogo = employee?.company?.logo || "";
  const companyName = employee?.company?.name || "Company";

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/card/${companySlug}/${employeeId}`);
        setEmployee(data);
      } catch (err) {
        setError(err.response?.data?.error || "Employee not found");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [companySlug, employeeId]);

  const handleSendEmail = async () => {
    setEmailLoading(true);
    try {
      const { data } = await api.post(
        `/card/${companySlug}/${employeeId}/send-email`,
      );
      toast.success(data.message || "Card sent via email!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to send email");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const printWindow = window.open("", "_blank");
      const joinYear = employee.joiningDate
        ? new Date(employee.joiningDate).getFullYear()
        : new Date().getFullYear();
      const expYear = joinYear + 3;
      const initials = `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`;

      const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${employee.firstName} ${employee.lastName} — Employee Card</title>
  <style>
    @page { size: A4 portrait; margin: 20mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; background: #f1f5f9; }

    .page-title {
      text-align: center;
      font-size: 13px;
      color: #64748b;
      margin-bottom: 18px;
      font-weight: 600;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    /* ── CARD WRAPPER ── */
    .card-wrap {
      width: 85.6mm;
      margin: 0 auto 24px;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0,0,0,0.22);
    }

    /* ── FRONT ── */
    .front {
      background: linear-gradient(145deg, ${themeColor} 0%, ${themeColor}cc 100%);
      position: relative;
    }
    .gold-bar { height: 4px; background: linear-gradient(90deg, ${accentColor}, #fff9, ${accentColor}); }
    .front-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 14px 8px;
    }
    .company-name { color: #fff; font-weight: 800; font-size: 10px; line-height: 1.2; }
    .card-label { color: ${accentColor}; font-size: 6px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
    .valid-label { color: rgba(255,255,255,0.45); font-size: 6px; text-transform: uppercase; letter-spacing: 0.8px; text-align:right; }
    .valid-value { color: ${accentColor}; font-size: 10px; font-weight: 800; font-family: monospace; text-align:right; }
    .divider { height: 1px; background: linear-gradient(90deg, transparent, ${accentColor}55, transparent); margin: 0 14px; }
    .front-body { display: flex; gap: 12px; padding: 10px 14px 12px; }
    .photo {
      width: 52px; height: 64px; border-radius: 8px;
      border: 2px solid ${accentColor};
      flex-shrink: 0; overflow: hidden;
      background: rgba(255,255,255,0.1);
      display: flex; align-items: center; justify-content: center;
      color: ${accentColor}; font-size: 20px; font-weight: 800;
    }
    .photo img { width: 100%; height: 100%; object-fit: cover; }
    .blood-badge { background: #dc2626; color: #fff; font-size: 7px; font-weight: 800; border-radius: 3px; padding: 2px 0; text-align: center; margin-top: 4px; }
    .emp-name { color: #fff; font-weight: 800; font-size: 11px; margin-bottom: 1px; }
    .emp-title { color: ${accentColor}; font-size: 7px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 7px; }
    .field-label { color: rgba(255,255,255,0.4); font-size: 6px; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700; }
    .field-value { color: rgba(255,255,255,0.9); font-size: 8px; font-weight: 600; margin-bottom: 4px; }
    .field-mono { font-family: monospace; }
    .front-footer {
      background: rgba(0,0,0,0.22); padding: 5px 14px;
      display: flex; align-items: center; justify-content: space-between;
    }
    .footer-mono { font-family: monospace; font-size: 6px; color: rgba(255,255,255,0.35); letter-spacing: 1.5px; }
    .chip { width: 22px; height: 16px; background: linear-gradient(135deg,${accentColor},#fff8); border-radius: 3px; border: 1px solid rgba(255,255,255,0.2); }

    /* ── BACK ── */
    .back { background: #f8fafc; }
    .mag-strip { height: 28px; background: linear-gradient(180deg,#111 0%,#222 50%,#111 100%); margin: 10px 0; }
    .back-body { display: flex; gap: 10px; padding: 0 14px 12px; }
    .sig-box { flex: 1; background: white; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 10px; }
    .sig-label { font-size: 6px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 5px; }
    .sig-name { font-family: Georgia,serif; font-style: italic; font-size: 15px; color: ${themeColor}; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; }
    .sig-title { font-size: 7px; color: #94a3b8; margin-top: 3px; }
    .qr-box { flex-shrink: 0; background: white; padding: 5px; border-radius: 6px; border: 2px solid ${themeColor}; align-self: flex-start; }
    .qr-box img { width: 60px; height: 60px; display: block; }
    .qr-label { font-size: 6px; text-align: center; color: #94a3b8; margin-top: 2px; font-weight: 700; text-transform: uppercase; }
    .back-info { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px 10px; padding: 0 14px 10px; }
    .back-field-label { font-size: 6px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.6px; font-weight: 700; margin-bottom: 1px; }
    .back-field-value { font-size: 8px; color: #1e293b; font-weight: 700; }
    .emergency { margin: 0 14px 10px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 7px 10px; }
    .em-label { font-size: 6px; color: #ef4444; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; }
    .em-value { font-size: 8px; color: #7f1d1d; font-weight: 700; margin-top: 2px; }
    .back-footer {
      background: ${themeColor}; padding: 7px 14px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .back-footer-text { font-size: 6px; color: rgba(255,255,255,0.6); line-height: 1.7; max-width: 70%; }
    .back-footer-accent { color: ${accentColor}; font-weight: 700; }
    .card-no-label { font-size: 6px; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.6px; text-align:right; }
    .card-no-value { font-size: 8px; color: ${accentColor}; font-family: monospace; font-weight: 700; text-align:right; }

    /* section divider between front and back */
    .section-label {
      text-align: center; font-size: 10px; color: #94a3b8;
      font-weight: 600; text-transform: uppercase; letter-spacing: 1px;
      margin-bottom: 10px;
    }
  </style>
</head>
<body>

  <p class="page-title">${employee.firstName} ${employee.lastName} &mdash; Official Employee ID Card</p>

  <!-- ═══════════ FRONT ═══════════ -->
  <p class="section-label">&#x1F4B3; Front Side</p>
  <div class="card-wrap front">
    <div class="gold-bar"></div>
    <div class="front-header">
      <div>
        ${companyLogo ? `<img src="${companyLogo}" style="height:18px;max-width:36px;object-fit:contain;background:white;padding:2px 4px;border-radius:3px;display:block;margin-bottom:3px;" />` : ""}
        <div class="company-name">${companyName}</div>
        <div class="card-label">Official Employee ID Card</div>
      </div>
      <div>
        <div class="valid-label">Valid Thru</div>
        <div class="valid-value">${String(joinYear).slice(2)}/${String(expYear).slice(2)}</div>
      </div>
    </div>
    <div class="divider"></div>
    <div class="front-body">
      <div>
        <div class="photo">
          ${employee.profilePicture ? `<img src="${employee.profilePicture}" />` : initials}
        </div>
        ${employee.bloodGroup ? `<div class="blood-badge">&#x1FA78; ${employee.bloodGroup}</div>` : ""}
      </div>
      <div style="flex:1;">
        <div class="emp-name">${employee.firstName} ${employee.lastName}</div>
        <div class="emp-title">${employee.jobTitle}</div>
        <div class="field-label">Employee ID</div>
        <div class="field-value field-mono">${employee.employeeId}</div>
        <div class="field-label">Department</div>
        <div class="field-value">${employee.department}</div>
        <div class="field-label">Joining Date</div>
        <div class="field-value">${employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString("en-GB") : "—"}</div>
      </div>
    </div>
    <div class="front-footer">
      <div class="footer-mono">${employee.employeeId} &middot; ${companyName.toUpperCase()}</div>
      <div class="chip"></div>
      <div class="footer-mono">Authorized Personnel Only</div>
    </div>
  </div>

  <!-- ═══════════ BACK ═══════════ -->
  <p class="section-label" style="margin-top:8px;">&#x1F4C4; Back Side</p>
  <div class="card-wrap back">
    <div class="gold-bar"></div>
    <div class="mag-strip"></div>
    <div class="back-body">
      <div class="sig-box">
        <div class="sig-label">Authorized Signature</div>
        <div class="sig-name">${employee.firstName} ${employee.lastName}</div>
        <div class="sig-title">${employee.jobTitle}</div>
      </div>
      ${
        employee.qrCode
          ? `
      <div class="qr-box">
        <img src="${employee.qrCode}" alt="QR Code" />
        <div class="qr-label">Scan to Verify</div>
      </div>`
          : ""
      }
    </div>
    <div class="back-info">
      <div>
        <div class="back-field-label">Blood Group</div>
        <div class="back-field-value">${employee.bloodGroup || "N/A"}</div>
      </div>
      <div>
        <div class="back-field-label">Date of Birth</div>
        <div class="back-field-value">${employee.dob ? new Date(employee.dob).toLocaleDateString("en-GB") : "—"}</div>
      </div>
      <div>
        <div class="back-field-label">CNIC Expiry</div>
        <div class="back-field-value">${employee.cnicExpiryDate ? new Date(employee.cnicExpiryDate).toLocaleDateString("en-GB") : "—"}</div>
      </div>
      <div>
        <div class="back-field-label">Phone</div>
        <div class="back-field-value">${employee.phone || "—"}</div>
      </div>
      <div>
        <div class="back-field-label">Email</div>
        <div class="back-field-value">${employee.email ? employee.email.split("@")[0] + "@..." : "—"}</div>
      </div>
      <div>
        <div class="back-field-label">Department</div>
        <div class="back-field-value">${employee.department || "—"}</div>
      </div>
    </div>
    ${
      employee.emergencyContact?.name
        ? `
    <div class="emergency">
      <div class="em-label">&#x1F6A8; Emergency Contact</div>
      <div class="em-value">${employee.emergencyContact.name} (${employee.emergencyContact.relation}) &mdash; ${employee.emergencyContact.phone}</div>
    </div>`
        : ""
    }
    <div class="back-footer">
      <div class="back-footer-text">
        This card is the property of <span class="back-footer-accent">${companyName}</span>.
        If found, please return to HR. Not transferable.
      </div>
      <div>
        <div class="card-no-label">Card No.</div>
        <div class="card-no-value">${employee.employeeId}</div>
      </div>
    </div>
  </div>

</body>
</html>`;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
        setTimeout(() => printWindow.close(), 1500);
      };
    } catch (err) {
      toast.error("Failed to generate PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  if (loading) {
    return (
      <PageWrap color="#1a3a6b">
        <div style={{ textAlign: "center", color: "white" }}>
          <Spinner size={48} />
          <p style={{ marginTop: 16, opacity: 0.8 }}>Loading Card...</p>
        </div>
      </PageWrap>
    );
  }

  if (error) {
    return (
      <PageWrap color="#dc2626">
        <div
          style={{
            background: "white",
            borderRadius: 16,
            padding: 40,
            textAlign: "center",
            maxWidth: 360,
          }}
        >
          <div style={{ fontSize: 56, marginBottom: 12 }}>❌</div>
          <h2
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: "#0f172a",
              marginBottom: 8,
            }}
          >
            Not Found
          </h2>
          <p style={{ color: "#64748b", fontSize: 14 }}>{error}</p>
        </div>
      </PageWrap>
    );
  }

  const joinYear = employee.joiningDate
    ? new Date(employee.joiningDate).getFullYear()
    : new Date().getFullYear();
  const expYear = joinYear + 3;
  const initials = `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`;

  return (
    <PageWrap color={themeColor}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        {/* Page Title */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "rgba(255,255,255,0.15)",
              color: "white",
              borderRadius: 20,
              padding: "6px 16px",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            🪪 Digital Employee Card
          </span>
        </div>

        {/* Front / Back Toggle */}
        <div
          style={{
            display: "flex",
            gap: 6,
            marginBottom: 16,
            justifyContent: "center",
          }}
        >
          {["front", "back"].map((s) => (
            <button
              key={s}
              onClick={() => setCardSide(s)}
              style={{
                padding: "7px 22px",
                borderRadius: 20,
                border: "none",
                cursor: "pointer",
                background: cardSide === s ? "white" : "rgba(255,255,255,0.18)",
                color: cardSide === s ? themeColor : "white",
                fontWeight: 700,
                fontSize: 13,
                transition: "all 0.2s",
              }}
            >
              {s === "front" ? "🪪 Front" : "🔲 Back"}
            </button>
          ))}
        </div>

        {/* ─── FRONT OF CARD ─── */}
        {cardSide === "front" && (
          <div
            ref={cardRef}
            style={{
              background: `linear-gradient(145deg, ${themeColor} 0%, ${themeColor}dd 100%)`,
              borderRadius: 18,
              overflow: "hidden",
              boxShadow: "0 24px 64px rgba(0,0,0,0.4)",
              fontFamily: "Arial, sans-serif",
              position: "relative",
            }}
          >
            {/* Gold strip */}
            <div
              style={{
                height: 5,
                background: `linear-gradient(90deg, ${accentColor}, #fff8, ${accentColor})`,
              }}
            />

            {/* Decorative circles */}
            <div
              style={{
                position: "absolute",
                top: -40,
                right: -40,
                width: 160,
                height: 160,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.04)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: -30,
                left: -30,
                width: 120,
                height: 120,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.04)",
                pointerEvents: "none",
              }}
            />

            {/* Header: Company + Valid Thru */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 20px 12px",
                position: "relative",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {companyLogo ? (
                  <img
                    src={companyLogo}
                    alt={companyName}
                    style={{
                      height: 38,
                      maxWidth: 80,
                      objectFit: "contain",
                      borderRadius: 6,
                      background: "white",
                      padding: "3px 6px",
                    }}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      background: `linear-gradient(135deg, ${accentColor}, ${accentColor}aa)`,
                      borderRadius: 8,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 18,
                    }}
                  >
                    🏛
                  </div>
                )}
                <div>
                  <div
                    style={{
                      color: "white",
                      fontWeight: 800,
                      fontSize: 15,
                      lineHeight: 1.1,
                    }}
                  >
                    {companyName}
                  </div>
                  <div
                    style={{
                      color: accentColor,
                      fontSize: 8,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "1.5px",
                    }}
                  >
                    Official Employee ID Card
                  </div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    color: "rgba(255,255,255,0.4)",
                    fontSize: 7,
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  Valid Thru
                </div>
                <div
                  style={{
                    color: accentColor,
                    fontSize: 12,
                    fontWeight: 800,
                    fontFamily: "monospace",
                  }}
                >
                  {String(joinYear).slice(2)}/{String(expYear).slice(2)}
                </div>
              </div>
            </div>

            <div
              style={{
                height: 1,
                background: `linear-gradient(90deg, transparent, ${accentColor}66, transparent)`,
                margin: "0 20px",
              }}
            />

            {/* Body: Photo + Info */}
            <div
              style={{
                display: "flex",
                gap: 16,
                padding: "14px 20px 16px",
                position: "relative",
              }}
            >
              <div style={{ flexShrink: 0 }}>
                {employee.profilePicture ? (
                  <img
                    src={employee.profilePicture}
                    alt="Photo"
                    style={{
                      width: 88,
                      height: 108,
                      objectFit: "cover",
                      borderRadius: 10,
                      border: `2px solid ${accentColor}`,
                      boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 88,
                      height: 108,
                      borderRadius: 10,
                      border: `2px solid ${accentColor}`,
                      background: "rgba(255,255,255,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: accentColor,
                      fontSize: 30,
                      fontWeight: 800,
                    }}
                  >
                    {initials}
                  </div>
                )}
                {employee.bloodGroup && (
                  <div
                    style={{
                      marginTop: 5,
                      background: "#dc2626",
                      color: "white",
                      fontSize: 9,
                      fontWeight: 800,
                      borderRadius: 4,
                      padding: "2px 0",
                      textAlign: "center",
                    }}
                  >
                    🩸 {employee.bloodGroup}
                  </div>
                )}
              </div>

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    color: "white",
                    fontWeight: 800,
                    fontSize: 16,
                    lineHeight: 1.2,
                    marginBottom: 2,
                  }}
                >
                  {employee.firstName} {employee.lastName}
                </div>
                <div
                  style={{
                    color: accentColor,
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                    marginBottom: 10,
                  }}
                >
                  {employee.jobTitle}
                </div>
                {[
                  {
                    label: "Employee ID",
                    value: employee.employeeId,
                    mono: true,
                  },
                  { label: "Department", value: employee.department },
                  {
                    label: "Joining Date",
                    value: employee.joiningDate
                      ? new Date(employee.joiningDate).toLocaleDateString(
                          "en-GB",
                        )
                      : "—",
                  },
                ].map((row) => (
                  <div key={row.label} style={{ marginBottom: 6 }}>
                    <div
                      style={{
                        color: "rgba(255,255,255,0.4)",
                        fontSize: 7,
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                        fontWeight: 700,
                      }}
                    >
                      {row.label}
                    </div>
                    <div
                      style={{
                        color: "rgba(255,255,255,0.9)",
                        fontSize: 10,
                        fontWeight: 600,
                        fontFamily: row.mono ? "monospace" : "inherit",
                      }}
                    >
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer bar */}
            <div
              style={{
                background: "rgba(0,0,0,0.25)",
                padding: "8px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: 8,
                  color: "rgba(255,255,255,0.4)",
                  letterSpacing: "2px",
                }}
              >
                {employee.employeeId} · {companyName.toUpperCase()}
              </div>
              <div
                style={{
                  width: 26,
                  height: 18,
                  background: `linear-gradient(135deg, ${accentColor}, #fff8)`,
                  borderRadius: 3,
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              />
              <div
                style={{
                  fontSize: 7,
                  color: "rgba(255,255,255,0.35)",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                Authorized Personnel Only
              </div>
            </div>
          </div>
        )}

        {/* ─── BACK OF CARD ─── */}
        {cardSide === "back" && (
          <div
            style={{
              background: "#f1f5f9",
              borderRadius: 18,
              overflow: "hidden",
              boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
              fontFamily: "Arial, sans-serif",
            }}
          >
            <div
              style={{
                height: 5,
                background: `linear-gradient(90deg, ${accentColor}, #fff8, ${accentColor})`,
              }}
            />
            <div
              style={{
                height: 36,
                background:
                  "linear-gradient(180deg, #111 0%, #222 50%, #111 100%)",
                margin: "12px 0",
              }}
            />

            <div style={{ display: "flex", gap: 12, padding: "0 18px 14px" }}>
              <div
                style={{
                  flex: 1,
                  background: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: 8,
                  padding: "8px 12px",
                }}
              >
                <div
                  style={{
                    fontSize: 7,
                    color: "#94a3b8",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    marginBottom: 6,
                  }}
                >
                  Signature
                </div>
                <div
                  style={{
                    fontFamily: "Georgia, serif",
                    fontStyle: "italic",
                    fontSize: 20,
                    color: themeColor,
                    borderBottom: "1px solid #cbd5e1",
                    paddingBottom: 4,
                  }}
                >
                  {employee.firstName} {employee.lastName}
                </div>
                <div style={{ fontSize: 8, color: "#94a3b8", marginTop: 4 }}>
                  {employee.jobTitle}
                </div>
              </div>

              {employee.qrCode && (
                <div
                  style={{
                    flexShrink: 0,
                    background: "white",
                    padding: 6,
                    borderRadius: 8,
                    border: `2px solid ${themeColor}`,
                    alignSelf: "flex-start",
                  }}
                >
                  <img
                    src={employee.qrCode}
                    alt="QR"
                    style={{ width: 72, height: 72, display: "block" }}
                  />
                  <div
                    style={{
                      fontSize: 7,
                      textAlign: "center",
                      color: "#94a3b8",
                      marginTop: 3,
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    Scan to Verify
                  </div>
                </div>
              )}
            </div>

            {/* QR info banner */}
            <div
              style={{
                margin: "0 18px 12px",
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: 8,
                padding: "8px 12px",
                fontSize: 11,
                color: "#1e40af",
              }}
            >
              🔐 Scan the QR code above to verify this employee's identity and
              view full details.
            </div>

            <div
              style={{
                background: themeColor,
                padding: "8px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  fontSize: 7,
                  color: "rgba(255,255,255,0.65)",
                  lineHeight: 1.8,
                  maxWidth: "72%",
                }}
              >
                This is the Digital Id Card For{" "}
                <strong style={{ color: accentColor }}>{companyName}</strong>.
                You can use this intead of Physical Card
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: 7,
                    color: "rgba(255,255,255,0.4)",
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                  }}
                >
                  Card No.
                </div>
                <div
                  style={{
                    fontSize: 9,
                    color: accentColor,
                    fontFamily: "monospace",
                    fontWeight: 700,
                  }}
                >
                  {employee.employeeId}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── ACTION BUTTONS ─── */}
        <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
          <ActionBtn
            onClick={handleSendEmail}
            loading={emailLoading}
            icon="📧"
            color="#0f766e"
          >
            {emailLoading ? "Sending..." : "Send via Email"}
          </ActionBtn>
          <ActionBtn
            onClick={handleDownloadPDF}
            loading={pdfLoading}
            icon="📥"
            color="#7c3aed"
          >
            {pdfLoading ? "Generating..." : "Download Card"}
          </ActionBtn>
        </div>

        <p
          style={{
            textAlign: "center",
            marginTop: 14,
            fontSize: 11,
            color: "rgba(255,255,255,0.45)",
          }}
        >
          🔐 Scan QR code on card back to verify identity with OTP
        </p>
      </div>
    </PageWrap>
  );
}

function ActionBtn({ children, onClick, loading, icon, color }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{
        flex: 1,
        padding: "12px 14px",
        background: loading
          ? "rgba(255,255,255,0.12)"
          : "rgba(255,255,255,0.15)",
        color: "white",
        border: "1px solid rgba(255,255,255,0.25)",
        borderRadius: 12,
        fontSize: 13,
        fontWeight: 700,
        cursor: loading ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        transition: "all 0.2s",
        backdropFilter: "blur(4px)",
      }}
      onMouseEnter={(e) => {
        if (!loading)
          e.currentTarget.style.background = "rgba(255,255,255,0.25)";
      }}
      onMouseLeave={(e) => {
        if (!loading)
          e.currentTarget.style.background = "rgba(255,255,255,0.15)";
      }}
    >
      {loading ? <Spinner size={14} /> : <span>{icon}</span>}
      {children}
    </button>
  );
}

function PageWrap({ children, color }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: `linear-gradient(135deg, ${color} 0%, ${color}aa 60%, #0f172a 100%)`,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } * { box-sizing: border-box; }`}</style>
      {children}
    </div>
  );
}

function Spinner({ size = 20 }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        border: "2px solid rgba(255,255,255,0.3)",
        borderTopColor: "white",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
        display: "inline-block",
        flexShrink: 0,
      }}
    />
  );
}
