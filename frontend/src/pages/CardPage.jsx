import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({ baseURL: "/api" });

// ─── Styles ────────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .cp * { font-family: 'DM Sans', 'Segoe UI', sans-serif; box-sizing: border-box; }

  @keyframes cp-spin    { to { transform: rotate(360deg); } }
  @keyframes cp-rise    { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  @keyframes cp-glow    { 0%,100%{opacity:.45} 50%{opacity:.85} }
  @keyframes cp-flip-in { from { opacity:0; transform: rotateY(-12deg) scale(.97); } to { opacity:1; transform:rotateY(0) scale(1); } }

  .cp-card-wrap {
    border-radius: 22px; overflow: hidden;
    box-shadow: 0 32px 80px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.07);
    animation: cp-flip-in .35s cubic-bezier(.2,0,.2,1);
    position: relative;
  }

  .cp-action {
    flex:1; padding: 13px 16px; border-radius: 14px;
    border: 1.5px solid rgba(255,255,255,.18);
    background: rgba(255,255,255,.1);
    color: #fff; font-size: 14px; font-weight: 700;
    font-family: inherit; cursor: pointer;
    display:flex; align-items:center; justify-content:center; gap:8px;
    backdrop-filter: blur(10px);
    transition: all .2s ease;
  }
  .cp-action:hover:not(:disabled) {
    background: rgba(255,255,255,.22);
    border-color: rgba(255,255,255,.4);
    transform: translateY(-2px);
    box-shadow: 0 10px 28px rgba(0,0,0,.25);
  }
  .cp-action:disabled { opacity:.5; cursor:not-allowed; }

  .cp-pill {
    display:inline-flex; align-items:center; gap:7px;
    background: rgba(255,255,255,.12);
    border: 1px solid rgba(255,255,255,.2);
    backdrop-filter: blur(8px);
    color:#fff; border-radius:999px;
    padding:7px 18px; font-size:13px; font-weight:600;
    font-family:inherit;
  }

  .cp-tab {
    padding: 8px 22px; border-radius:999px; border:none;
    font-size:13px; font-weight:700; cursor:pointer;
    font-family:inherit; transition:all .2s ease;
    display:flex; align-items:center; gap:6px;
  }
  .cp-tab.on  { background:rgba(255,255,255,.95); box-shadow: 0 4px 16px rgba(0,0,0,.25); }
  .cp-tab.off { background:rgba(255,255,255,.12); color:rgba(255,255,255,.75); backdrop-filter:blur(4px); }
  .cp-tab.off:hover { background:rgba(255,255,255,.2); color:#fff; }
`;

// ─── Safe date formatter ────────────────────────────────────────────────────
// Handles ISO strings, timestamps, Date objects, and already-formatted strings
function formatDate(value) {
  if (!value) return null;
  // Already a readable short date string like "01/01/1990" — return as-is
  if (
    typeof value === "string" &&
    /^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/.test(value)
  ) {
    return value;
  }
  const d = new Date(value);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB"); // DD/MM/YYYY
}

// ─── Safe field resolver ─────────────────────────────────────────────────────
// Tries multiple common field name variations so slight backend naming
// differences don't silently cause fields to show "—"
function resolveField(obj, ...keys) {
  for (const key of keys) {
    const val = obj?.[key];
    if (val !== undefined && val !== null && val !== "") return val;
  }
  return null;
}

// ─── Main component ─────────────────────────────────────────────────────────
export default function CardPage() {
  const { companySlug, employeeId } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cardSide, setCardSide] = useState("front");
  const [emailLoading, setEmailLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const tc = employee?.company?.themeColor || "#1a3a6b";
  const ac = employee?.company?.accentColor || "#c9a84c";
  const logo = employee?.company?.logo || "";
  const coName = employee?.company?.name || "Company";

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/card/${companySlug}/${employeeId}`);
        setEmployee(data);
      } catch (err) {
        setError(err.response?.data?.error || "Employee not found");
      } finally {
        setLoading(false);
      }
    })();
  }, [companySlug, employeeId]);

  // ── Email ────────────────────────────────────────────────────────────────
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

  // ── PDF ──────────────────────────────────────────────────────────────────
  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const pw = window.open("", "_blank");
      const joinYear = employee.joiningDate
        ? new Date(employee.joiningDate).getFullYear()
        : new Date().getFullYear();
      const expYear = joinYear + 3;
      const initials = `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`;

      // Resolve fields with fallbacks for PDF
      const dob = resolveField(
        employee,
        "dob",
        "dateOfBirth",
        "birthDate",
        "date_of_birth",
      );
      const cnicExpiry = resolveField(
        employee,
        "cnicExpiryDate",
        "cnicExpiry",
        "cnic_expiry_date",
        "cnicExp",
      );
      const phone = resolveField(
        employee,
        "phone",
        "phoneNumber",
        "mobile",
        "contact",
        "contactNumber",
        "mobileNumber",
      );
      const email = resolveField(
        employee,
        "email",
        "emailAddress",
        "workEmail",
        "personalEmail",
      );

      pw.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<title>${employee.firstName} ${employee.lastName} — ID Card</title>
<style>
* {
  -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
  box-sizing: border-box; margin:0; padding:0;
}
@page { size: A4 portrait; margin: 16mm; }
body { font-family: 'Segoe UI', Arial, sans-serif; background:#e8edf2;
  -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }

.pg-title { text-align:center; font-size:13px; color:#475569; margin-bottom:5px;
  font-weight:700; letter-spacing:.6px; text-transform:uppercase; }
.pg-sub   { text-align:center; font-size:11px; color:#94a3b8; margin-bottom:20px; }
.sec-lbl  { text-align:center; font-size:10px; color:#94a3b8; font-weight:700;
  text-transform:uppercase; letter-spacing:1.5px; margin-bottom:11px; }

.card { width:85.6mm; margin:0 auto 26px; border-radius:18px; overflow:hidden;
  box-shadow: 0 12px 44px rgba(0,0,0,.3); }

.front-bg {
  background: linear-gradient(145deg, ${tc} 0%, ${tc}cc 100%) !important;
  -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
}
.gold { height:5px;
  background: linear-gradient(90deg,${ac},rgba(255,255,255,.55),${ac}) !important;
  -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }

.f-head { display:flex; align-items:center; justify-content:space-between; padding:12px 16px 10px; }
.co-name { color:#fff !important; font-weight:800; font-size:11px; line-height:1.2; }
.co-sub  { color:${ac} !important; font-size:6.5px; font-weight:700; text-transform:uppercase; letter-spacing:1.2px; }
.vt-lbl  { color:rgba(255,255,255,.4) !important; font-size:6.5px; text-transform:uppercase; letter-spacing:.8px; text-align:right; }
.vt-val  { color:${ac} !important; font-size:11px; font-weight:800; font-family:monospace; text-align:right; }
.divider { height:1px; background:linear-gradient(90deg,transparent,${ac}55,transparent) !important;
  margin:0 16px; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }

.f-body { display:flex; gap:13px; padding:11px 16px 14px; }
.photo  { width:60px; height:74px; border-radius:9px; border:2px solid ${ac} !important;
  flex-shrink:0; overflow:hidden;
  background:rgba(255,255,255,.1) !important; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
  display:flex; align-items:center; justify-content:center;
  color:${ac} !important; font-size:22px; font-weight:800; }
.photo img { width:100%; height:100%; object-fit:cover; }
.blood { background:#dc2626 !important; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
  color:#fff !important; font-size:7px; font-weight:800; border-radius:4px; padding:2px 0; text-align:center; margin-top:4px; }
.e-name  { color:#fff !important; font-weight:800; font-size:12px; margin-bottom:1px; }
.e-title { color:${ac} !important; font-size:7.5px; font-weight:600; text-transform:uppercase; letter-spacing:.7px; margin-bottom:9px; }
.fl  { color:rgba(255,255,255,.4) !important; font-size:6.5px; text-transform:uppercase; letter-spacing:.9px; font-weight:700; }
.fv  { color:rgba(255,255,255,.92) !important; font-size:9px; font-weight:600; margin-bottom:5px; }

.f-foot {
  background:rgba(0,0,0,.28) !important;
  -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
  padding:6px 16px; display:flex; align-items:center; justify-content:space-between; }
.mono { font-family:monospace; font-size:6.5px; color:rgba(255,255,255,.35) !important; letter-spacing:1.5px; }
.chip { width:24px; height:17px;
  background:linear-gradient(135deg,${ac},rgba(255,255,255,.55)) !important;
  -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
  border-radius:3px; border:1px solid rgba(255,255,255,.2); }

.back-bg { background:#f8fafc !important; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }
.mag { height:32px;
  background:linear-gradient(180deg,#111 0%,#222 50%,#111 100%) !important;
  -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; margin:12px 0; }

.b-body { display:flex; gap:10px; padding:0 16px 12px; }
.sig-box { flex:1; background:#fff !important; border:1px solid #e2e8f0; border-radius:8px; padding:8px 10px; }
.sig-lbl { font-size:6.5px; color:#94a3b8 !important; text-transform:uppercase; letter-spacing:1px; margin-bottom:5px; }
.sig-name{ font-family:Georgia,serif; font-style:italic; font-size:17px; color:${tc} !important; border-bottom:1px solid #cbd5e1; padding-bottom:3px; }
.sig-sub { font-size:7.5px; color:#94a3b8 !important; margin-top:3px; }
.qr-box  { flex-shrink:0; background:#fff !important; padding:5px; border-radius:8px;
  border:2px solid ${tc} !important; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
  align-self:flex-start; }
.qr-box img { width:66px; height:66px; display:block; }
.qr-lbl { font-size:6.5px; text-align:center; color:#94a3b8 !important; margin-top:2px;
  font-weight:700; text-transform:uppercase; }

.b-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px 10px; padding:0 16px 10px; }
.bfl { font-size:6.5px; color:#94a3b8 !important; text-transform:uppercase; letter-spacing:.7px; font-weight:700; margin-bottom:1px; }
.bfv { font-size:9px; color:#1e293b !important; font-weight:700; }

.ec  { margin:0 16px 10px;
  background:#fef2f2 !important; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
  border:1px solid #fecaca; border-radius:7px; padding:7px 10px; }
.ec-lbl { font-size:6.5px; color:#ef4444 !important; font-weight:700; text-transform:uppercase; letter-spacing:.7px; }
.ec-val { font-size:9px; color:#7f1d1d !important; font-weight:700; margin-top:2px; }

.b-foot {
  background:${tc} !important;
  -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
  padding:8px 16px; display:flex; justify-content:space-between; align-items:center; }
.b-foot-txt   { font-size:7px; color:rgba(255,255,255,.65) !important; line-height:1.8; max-width:70%; }
.b-foot-ac    { color:${ac} !important; font-weight:700; }
.cn-lbl { font-size:7px; color:rgba(255,255,255,.4) !important; text-transform:uppercase; letter-spacing:.7px; text-align:right; }
.cn-val { font-size:9px; color:${ac} !important; font-family:monospace; font-weight:700; text-align:right; }
</style>
</head>
<body>
<p class="pg-title">${employee.firstName} ${employee.lastName} &mdash; Official Employee ID Card</p>
<p class="pg-sub">${coName} &middot; ${employee.department}</p>

<!-- FRONT -->
<p class="sec-lbl">&#x1F4B3; Front Side</p>
<div class="card">
<div class="front-bg">
  <div class="gold"></div>
  <div class="f-head">
    <div>
      ${logo ? `<img src="${logo}" style="height:20px;max-width:44px;object-fit:contain;background:white;padding:2px 5px;border-radius:4px;display:block;margin-bottom:4px;"/>` : ""}
      <div class="co-name">${coName}</div>
      <div class="co-sub">Official Employee ID Card</div>
    </div>
    <div>
      <div class="vt-lbl">Valid Thru</div>
      <div class="vt-val">${String(joinYear).slice(2)}/${String(expYear).slice(2)}</div>
    </div>
  </div>
  <div class="divider"></div>
  <div class="f-body">
    <div>
      <div class="photo">
        ${employee.profilePicture ? `<img src="${employee.profilePicture}"/>` : initials}
      </div>
      ${employee.bloodGroup ? `<div class="blood">&#x1FA78; ${employee.bloodGroup}</div>` : ""}
    </div>
    <div style="flex:1">
      <div class="e-name">${employee.firstName} ${employee.lastName}</div>
      <div class="e-title">${employee.jobTitle}</div>
      <div class="fl">Employee ID</div><div class="fv" style="font-family:monospace">${employee.employeeId}</div>
      <div class="fl">Department</div><div class="fv">${employee.department}</div>
      <div class="fl">Joining Date</div><div class="fv">${employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString("en-GB") : "—"}</div>
    </div>
  </div>
  <div class="f-foot">
    <div class="mono">${employee.employeeId} &middot; ${coName.toUpperCase()}</div>
    <div class="chip"></div>
    <div class="mono">Authorized Personnel Only</div>
  </div>
</div>
</div>

<!-- BACK -->
<p class="sec-lbl" style="margin-top:10px;">&#x1F4C4; Back Side</p>
<div class="card">
<div class="back-bg">
  <div class="gold"></div>
  <div class="mag"></div>
  <div class="b-body">
    <div class="sig-box">
      <div class="sig-lbl">Authorized Signature</div>
      <div class="sig-name">${employee.firstName} ${employee.lastName}</div>
      <div class="sig-sub">${employee.jobTitle}</div>
    </div>
    ${
      employee.qrCode
        ? `
    <div class="qr-box">
      <img src="${employee.qrCode}" alt="QR"/>
      <div class="qr-lbl">Scan to Verify</div>
    </div>`
        : ""
    }
  </div>
  <div class="b-grid">
    <div><div class="bfl">Blood Group</div><div class="bfv">${employee.bloodGroup || "N/A"}</div></div>
    <div><div class="bfl">Department</div><div class="bfv">${employee.department || "—"}</div></div>
  </div>
  ${
    employee.emergencyContact?.name
      ? `
  <div class="ec">
    <div class="ec-lbl">&#x1F6A8; Emergency Contact</div>
    <div class="ec-val">${employee.emergencyContact.name} (${employee.emergencyContact.relation}) &mdash; ${employee.emergencyContact.phone}</div>
  </div>`
      : ""
  }
  <div class="b-foot">
    <div class="b-foot-txt">This card is the property of <span class="b-foot-ac">${coName}</span>. If found, return to HR. Not transferable.</div>
    <div>
      <div class="cn-lbl">Card No.</div>
      <div class="cn-val">${employee.employeeId}</div>
    </div>
  </div>
</div>
</div>
</body></html>`);
      pw.document.close();
      pw.onload = () => {
        pw.print();
        setTimeout(() => pw.close(), 1500);
      };
    } catch {
      toast.error("Failed to generate PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  // ── States ───────────────────────────────────────────────────────────────
  if (loading)
    return (
      <Shell tc="#1a3a6b">
        <div style={{ textAlign: "center", color: "white" }}>
          <Spin size={44} />
          <p
            style={{
              marginTop: 14,
              opacity: 0.65,
              fontSize: 13,
              fontFamily: "'DM Sans',sans-serif",
            }}
          >
            Loading card…
          </p>
        </div>
      </Shell>
    );

  if (error)
    return (
      <Shell tc="#0f172a">
        <div
          style={{
            background: "rgba(255,255,255,.07)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,.12)",
            borderRadius: 22,
            padding: "40px 36px",
            textAlign: "center",
            maxWidth: 360,
          }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 16,
              background: "rgba(239,68,68,.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h2
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: "#fff",
              margin: "0 0 8px",
              fontFamily: "'DM Sans',sans-serif",
            }}
          >
            Card Not Found
          </h2>
          <p
            style={{
              color: "rgba(255,255,255,.45)",
              fontSize: 13,
              fontFamily: "'DM Sans',sans-serif",
            }}
          >
            {error}
          </p>
        </div>
      </Shell>
    );

  const joinYear = employee.joiningDate
    ? new Date(employee.joiningDate).getFullYear()
    : new Date().getFullYear();
  const expYear = joinYear + 3;
  const initials = `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`;

  return (
    <Shell tc={tc}>
      <div className="cp" style={{ width: "100%", maxWidth: 440, "--tc": tc }}>
        <style>{STYLES}</style>

        {/* ── Badge ───────────────────────────────────────────────── */}
        <div
          style={{
            textAlign: "center",
            marginBottom: 18,
            animation: "cp-rise .3s ease-out",
          }}
        >
          <span className="cp-pill">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke={ac}
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
            Digital Employee ID Card
          </span>
        </div>

        {/* ── Name ────────────────────────────────────────────────── */}
        <div
          style={{
            textAlign: "center",
            marginBottom: 20,
            animation: "cp-rise .32s ease-out .04s both",
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: "#fff",
              letterSpacing: "-.02em",
            }}
          >
            {employee.firstName} {employee.lastName}
          </div>
          <div
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,.5)",
              marginTop: 4,
            }}
          >
            {employee.jobTitle} &nbsp;·&nbsp; {employee.department}
          </div>
        </div>

        {/* ── Toggle ──────────────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            gap: 6,
            justifyContent: "center",
            marginBottom: 18,
          }}
        >
          {[
            { id: "front", label: "Front", icon: <CardFrontIcon /> },
            { id: "back", label: "Back", icon: <CardBackIcon /> },
          ].map(({ id, label, icon }) => (
            <button
              key={id}
              className={`cp-tab ${cardSide === id ? "on" : "off"}`}
              style={cardSide === id ? { color: tc } : {}}
              onClick={() => setCardSide(id)}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>

        {/* ── Card ────────────────────────────────────────────────── */}
        <div style={{ animation: "cp-rise .38s ease-out .08s both" }}>
          {cardSide === "front" ? (
            <div className="cp-card-wrap">
              <FrontFace
                e={employee}
                tc={tc}
                ac={ac}
                logo={logo}
                coName={coName}
                joinYear={joinYear}
                expYear={expYear}
                initials={initials}
              />
            </div>
          ) : (
            <div className="cp-card-wrap">
              <BackFace e={employee} tc={tc} ac={ac} coName={coName} />
            </div>
          )}
        </div>

        {/* ── Actions ─────────────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            gap: 10,
            marginTop: 22,
            animation: "cp-rise .4s ease-out .14s both",
          }}
        >
          <button
            className="cp-action"
            onClick={handleSendEmail}
            disabled={emailLoading}
          >
            {emailLoading ? <Spin size={15} /> : <MailIcon />}
            {emailLoading ? "Sending…" : "Send via Email"}
          </button>
          <button
            className="cp-action"
            onClick={handleDownloadPDF}
            disabled={pdfLoading}
          >
            {pdfLoading ? <Spin size={15} /> : <DownloadIcon />}
            {pdfLoading ? "Generating…" : "Download PDF"}
          </button>
        </div>

        <p
          style={{
            textAlign: "center",
            marginTop: 14,
            fontSize: 11.5,
            color: "rgba(255,255,255,.35)",
            fontFamily: "'DM Sans',sans-serif",
          }}
        >
          Flip card to view QR · Scan to verify identity
        </p>
      </div>
    </Shell>
  );
}

// ─── Front face ────────────────────────────────────────────────────────────
function FrontFace({ e, tc, ac, logo, coName, joinYear, expYear, initials }) {
  return (
    <div
      style={{
        background: `linear-gradient(145deg, ${tc} 0%, ${tc}cc 100%)`,
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative blobs */}
      <div
        style={{
          position: "absolute",
          top: -60,
          right: -60,
          width: 200,
          height: 200,
          borderRadius: "50%",
          background: "rgba(255,255,255,.04)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -40,
          left: -40,
          width: 150,
          height: 150,
          borderRadius: "50%",
          background: "rgba(255,255,255,.04)",
          pointerEvents: "none",
        }}
      />

      {/* Gold strip */}
      <div
        style={{
          height: 5,
          background: `linear-gradient(90deg,${ac},rgba(255,255,255,.5),${ac})`,
        }}
      />

      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 22px 12px",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {logo ? (
            <img
              src={logo}
              alt={coName}
              style={{
                height: 40,
                maxWidth: 84,
                objectFit: "contain",
                borderRadius: 7,
                background: "white",
                padding: "3px 7px",
              }}
              onError={(ev) => (ev.target.style.display = "none")}
            />
          ) : (
            <div
              style={{
                width: 40,
                height: 40,
                background: `linear-gradient(135deg,${ac},${ac}99)`,
                borderRadius: 9,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
              }}
            >
              🏛
            </div>
          )}
          <div>
            <div
              style={{
                color: "#fff",
                fontWeight: 800,
                fontSize: 15,
                lineHeight: 1.15,
              }}
            >
              {coName}
            </div>
            <div
              style={{
                color: ac,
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
              color: "rgba(255,255,255,.38)",
              fontSize: 7,
              textTransform: "uppercase",
              letterSpacing: "1px",
            }}
          >
            Valid Thru
          </div>
          <div
            style={{
              color: ac,
              fontSize: 13,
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
          background: `linear-gradient(90deg,transparent,${ac}55,transparent)`,
          margin: "0 22px",
        }}
      />

      {/* Body */}
      <div
        style={{
          display: "flex",
          gap: 16,
          padding: "15px 22px 17px",
          position: "relative",
        }}
      >
        <div style={{ flexShrink: 0 }}>
          {e.profilePicture ? (
            <img
              src={e.profilePicture}
              alt="Photo"
              style={{
                width: 90,
                height: 112,
                objectFit: "cover",
                borderRadius: 12,
                border: `2.5px solid ${ac}`,
                boxShadow: "0 6px 20px rgba(0,0,0,.4)",
              }}
            />
          ) : (
            <div
              style={{
                width: 90,
                height: 112,
                borderRadius: 12,
                border: `2.5px solid ${ac}`,
                background: "rgba(255,255,255,.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: ac,
                fontSize: 32,
                fontWeight: 800,
              }}
            >
              {initials}
            </div>
          )}
          {e.bloodGroup && (
            <div
              style={{
                marginTop: 5,
                background: "#dc2626",
                color: "white",
                fontSize: 9,
                fontWeight: 800,
                borderRadius: 5,
                padding: "2px 0",
                textAlign: "center",
              }}
            >
              🩸 {e.bloodGroup}
            </div>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              color: "white",
              fontWeight: 800,
              fontSize: 17,
              lineHeight: 1.2,
              marginBottom: 2,
            }}
          >
            {e.firstName} {e.lastName}
          </div>
          <div
            style={{
              color: ac,
              fontSize: 10,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: ".9px",
              marginBottom: 13,
            }}
          >
            {e.jobTitle}
          </div>
          {[
            { lbl: "Employee ID", val: e.employeeId, mono: true },
            { lbl: "Department", val: e.department },
            {
              lbl: "Joining Date",
              val: e.joiningDate
                ? new Date(e.joiningDate).toLocaleDateString("en-GB")
                : "—",
            },
          ].map((r) => (
            <div key={r.lbl} style={{ marginBottom: 8 }}>
              <div
                style={{
                  color: "rgba(255,255,255,.38)",
                  fontSize: 7,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  fontWeight: 700,
                }}
              >
                {r.lbl}
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,.92)",
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: r.mono ? "monospace" : "inherit",
                }}
              >
                {r.val}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          background: "rgba(0,0,0,.27)",
          padding: "9px 22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: "monospace",
            fontSize: 8,
            color: "rgba(255,255,255,.35)",
            letterSpacing: "2px",
          }}
        >
          {e.employeeId} · {coName.toUpperCase()}
        </span>
        <div
          style={{
            width: 28,
            height: 19,
            background: `linear-gradient(135deg,${ac},rgba(255,255,255,.5))`,
            borderRadius: 3,
            border: "1px solid rgba(255,255,255,.2)",
          }}
        />
        <span
          style={{
            fontSize: 7,
            color: "rgba(255,255,255,.3)",
            textTransform: "uppercase",
            letterSpacing: "1px",
          }}
        >
          Authorized Personnel Only
        </span>
      </div>
    </div>
  );
}

// ─── Back face ─────────────────────────────────────────────────────────────
function BackFace({ e, tc, ac, coName }) {
  // Resolve fields with common alternative field name fallbacks
  const dob = resolveField(
    e,
    "dob",
    "dateOfBirth",
    "birthDate",
    "date_of_birth",
  );
  const cnicExpiry = resolveField(
    e,
    "cnicExpiryDate",
    "cnicExpiry",
    "cnic_expiry_date",
    "cnicExp",
  );
  const phone = resolveField(
    e,
    "phone",
    "phoneNumber",
    "mobile",
    "contact",
    "contactNumber",
    "mobileNumber",
  );
  const email = resolveField(
    e,
    "email",
    "emailAddress",
    "workEmail",
    "personalEmail",
  );

  return (
    <div
      style={{
        background: "#f1f5f9",
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
      }}
    >
      <div
        style={{
          height: 5,
          background: `linear-gradient(90deg,${ac},rgba(255,255,255,.5),${ac})`,
        }}
      />
      <div
        style={{
          height: 38,
          background: "linear-gradient(180deg,#111 0%,#1e1e1e 50%,#111 100%)",
          margin: "12px 0",
        }}
      />

      {/* Sig + QR */}
      <div style={{ display: "flex", gap: 12, padding: "0 20px 14px" }}>
        <div
          style={{
            flex: 1,
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: 10,
            padding: "10px 12px",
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
              fontFamily: "Georgia,serif",
              fontStyle: "italic",
              fontSize: 21,
              color: tc,
              borderBottom: "1px solid #cbd5e1",
              paddingBottom: 4,
            }}
          >
            {e.firstName} {e.lastName}
          </div>
          <div style={{ fontSize: 8.5, color: "#94a3b8", marginTop: 4 }}>
            {e.jobTitle}
          </div>
        </div>
        {e.qrCode && (
          <div
            style={{
              flexShrink: 0,
              background: "white",
              padding: 6,
              borderRadius: 10,
              border: `2px solid ${tc}`,
              alignSelf: "flex-start",
            }}
          >
            <img
              src={e.qrCode}
              alt="QR"
              style={{ width: 76, height: 76, display: "block" }}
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

      {/* Info grid — using resolved fields with safe date formatting */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "7px 12px",
          padding: "0 20px 12px",
        }}
      >
        {[
          { l: "Blood Group", v: e.bloodGroup || "N/A" },
          { l: "Department", v: e.department || "—" },
        ].map((f) => (
          <div key={f.l}>
            <div
              style={{
                fontSize: 7,
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: ".7px",
                fontWeight: 700,
                marginBottom: 1,
              }}
            >
              {f.l}
            </div>
            <div style={{ fontSize: 10, color: "#1e293b", fontWeight: 700 }}>
              {f.v}
            </div>
          </div>
        ))}
      </div>

      {/* Emergency */}
      {e.emergencyContact?.name && (
        <div
          style={{
            margin: "0 20px 12px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 8,
            padding: "8px 12px",
          }}
        >
          <div
            style={{
              fontSize: 7,
              color: "#ef4444",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: ".7px",
            }}
          >
            🚨 Emergency Contact
          </div>
          <div
            style={{
              fontSize: 10,
              color: "#7f1d1d",
              fontWeight: 700,
              marginTop: 3,
            }}
          >
            {e.emergencyContact.name} ({e.emergencyContact.relation}) —{" "}
            {e.emergencyContact.phone}
          </div>
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          background: tc,
          padding: "10px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontSize: 8,
            color: "rgba(255,255,255,.65)",
            lineHeight: 1.8,
            maxWidth: "72%",
          }}
        >
          This card is the property of{" "}
          <strong style={{ color: ac }}>{coName}</strong>. If found, please
          return to HR. Not transferable.
        </div>
        <div style={{ textAlign: "right" }}>
          <div
            style={{
              fontSize: 7,
              color: "rgba(255,255,255,.4)",
              textTransform: "uppercase",
              letterSpacing: ".8px",
            }}
          >
            Card No.
          </div>
          <div
            style={{
              fontSize: 10,
              color: ac,
              fontFamily: "monospace",
              fontWeight: 700,
            }}
          >
            {e.employeeId}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Shell / page wrapper ──────────────────────────────────────────────────
function Shell({ children, tc }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "36px 20px",
        background: `radial-gradient(ellipse at 50% 0%, ${tc}77 0%, #0a1628 62%)`,
        fontFamily: "'DM Sans',sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient top glow */}
      <div
        style={{
          position: "absolute",
          top: -80,
          left: "50%",
          transform: "translateX(-50%)",
          width: 560,
          height: 380,
          borderRadius: "50%",
          background: `radial-gradient(ellipse, ${tc}44 0%, transparent 70%)`,
          pointerEvents: "none",
          animation: "cp-glow 4.5s ease-in-out infinite",
        }}
      />
      <style>{`
        @keyframes cp-glow  { 0%,100%{opacity:.45} 50%{opacity:.9} }
        @keyframes cp-spin  { to { transform:rotate(360deg); } }
        @keyframes cp-rise  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:none} }
        @keyframes cp-flip-in { from{opacity:0;transform:rotateY(-12deg) scale(.97)} to{opacity:1;transform:none} }
        * { box-sizing:border-box; }
      `}</style>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ─── Helpers ───────────────────────────────────────────────────────────────
function Spin({ size = 20 }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        border: "2px solid rgba(255,255,255,.22)",
        borderTopColor: "white",
        borderRadius: "50%",
        display: "inline-block",
        flexShrink: 0,
        animation: "cp-spin .75s linear infinite",
      }}
    />
  );
}

const SvgIcon = ({ size = 16, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0 }}
  >
    {children}
  </svg>
);
const MailIcon = () => (
  <SvgIcon>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </SvgIcon>
);
const DownloadIcon = () => (
  <SvgIcon>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </SvgIcon>
);
const CardFrontIcon = () => (
  <SvgIcon size={14}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </SvgIcon>
);
const CardBackIcon = () => (
  <SvgIcon size={14}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="6" y1="14" x2="12" y2="14" />
    <line x1="6" y1="17" x2="9" y2="17" />
  </SvgIcon>
);
