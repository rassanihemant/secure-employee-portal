import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  MdCheckCircle,
  MdErrorOutline,
  MdLock,
  MdEmail,
  MdSmartphone,
  MdArrowBack,
  MdPeople,
  MdWarning,
} from "react-icons/md";

const api = axios.create({ baseURL: "/api" });

const STAGE = {
  LOADING: "loading",
  CHANNEL: "channel",
  OTP: "otp",
  VERIFIED: "verified",
  ERROR: "error",
};

//Global Styles
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap');

  .vp * { font-family: 'Inter', sans-serif; }

  @keyframes vp-up     { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes vp-rotate { to { transform: rotate(360deg); } }

  .vp-anim { animation: vp-up .3s ease-out; }

  /* OTP boxes — highly custom, no Bootstrap equivalent */
  .vp-otp-wrap { display:flex; gap:8px; justify-content:center; margin-bottom:6px; }
  .vp-otp-box {
    width:50px; height:58px; border:1.5px solid #e5e7eb;
    border-radius:10px; text-align:center;
    font-size:24px; font-weight:700;
    font-family:'JetBrains Mono',monospace;
    color:#111827; background:#f9fafb;
    outline:none; transition:all .15s; cursor:text;
  }
  .vp-otp-box:focus  { border-color:var(--tc); background:var(--tc-tint); box-shadow:0 0 0 3px var(--tc-ring); }
  .vp-otp-box.filled { border-color:var(--tc); background:var(--tc-tint); }

  /* Radio option — theme-tint hover, no Bootstrap equivalent */
  .vp-radio-opt {
    display:flex; align-items:center; gap:14px;
    padding:14px 16px; border:1.5px solid #e5e7eb;
    border-radius:10px; cursor:pointer; margin-bottom:8px;
    background:#fff; transition:all .15s;
  }
  .vp-radio-opt:hover, .vp-radio-opt.active { border-color:var(--tc); background:var(--tc-tint); }
  .vp-radio-dot {
    width:20px; height:20px; border-radius:50%; flex-shrink:0; margin-left:auto;
    border:2px solid #d1d5db; display:flex; align-items:center; justify-content:center;
    transition:all .15s;
  }
  .vp-radio-dot.active { background:var(--tc); border-color:var(--tc); }

  /* Send / verify button — theme colored */
  .vp-btn {
    width:100%; padding:12px; border:none; border-radius:10px;
    font-size:14px; font-weight:600; cursor:pointer;
    display:flex; align-items:center; justify-content:center; gap:8px;
    font-family:'Inter',sans-serif; transition:all .15s; color:#fff;
  }
  .vp-btn:hover:not(:disabled) { filter:brightness(1.08); transform:translateY(-1px); box-shadow:0 4px 14px var(--tc-shadow); }
  .vp-btn:disabled { opacity:.6; cursor:not-allowed; transform:none; }

  /* Resend button */
  .vp-resend-btn {
    background:none; border:none; font-size:13px; font-weight:600;
    cursor:pointer; font-family:'Inter',sans-serif;
    display:block; width:100%; text-align:center;
    padding:8px; border-radius:8px; transition:background .15s;
    color:var(--tc);
  }
  .vp-resend-btn:hover { background:#f1f5f9; }

  /* ID card — pixel-perfect, inline styles intentionally kept */
  .vp-id-card {
    border-radius:16px; overflow:hidden;
    box-shadow:0 4px 20px rgba(0,0,0,.12), 0 0 0 1px rgba(0,0,0,.06);
  }
  .vp-id-head { display:flex; align-items:center; justify-content:space-between; padding:18px 22px 14px; }
  .vp-id-divider { height:1px; margin:0 22px; opacity:.25; }
  .vp-id-body { display:flex; gap:18px; padding:16px 22px 18px; }
  .vp-id-photo { width:90px; height:112px; border-radius:10px; object-fit:cover; flex-shrink:0; }
  .vp-id-photo-placeholder {
    width:90px; height:112px; border-radius:10px; flex-shrink:0;
    display:flex; align-items:center; justify-content:center;
    font-size:30px; font-weight:800; background:rgba(255,255,255,.15);
  }
  .vp-id-foot {
    display:flex; align-items:center; justify-content:space-between;
    padding:9px 22px; background:rgba(0,0,0,.22);
  }
  .vp-id-foot-mono { font-family:'JetBrains Mono',monospace; font-size:9px; color:rgba(255,255,255,.55); letter-spacing:1.5px; }

  /* Dependent item */
  .vp-dep-item {
    display:flex; align-items:center; gap:14px;
    padding:12px 16px; border:1px solid #e5e7eb;
    border-radius:10px; margin-bottom:8px; background:#fafbff;
  }

  /* Mono font util */
  .font-mono { font-family:'JetBrains Mono',monospace !important; }

  @media (max-width: 480px) {
    .vp-otp-box { width:42px; height:52px; font-size:20px; }
  }
`;

export default function VerifyPage() {
  const { companySlug, employeeId } = useParams();
  const [stage, setStage] = useState(STAGE.LOADING);
  const [info, setInfo] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [channel, setChannel] = useState("email");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const inputRefs = useRef([]);

  const tc =
    info?.company?.themeColor || employee?.company?.themeColor || "#1d4ed8";
  const ac = "#d4a84b";
  const logo = info?.company?.logo || employee?.company?.logo || "";

  const cssVars = {
    "--tc": tc,
    "--tc-tint": `${tc}12`,
    "--tc-ring": `${tc}30`,
    "--tc-shadow": `${tc}40`,
  };

  useEffect(() => {
    (async () => {
      const tokenKey = `vt_${companySlug}_${employeeId}`;
      const saved = sessionStorage.getItem(tokenKey);
      if (saved) {
        try {
          const { data } = await api.get(
            `/otp/resume/${companySlug}/${employeeId}`,
            {
              headers: { Authorization: `Bearer ${saved}` },
            },
          );
          setEmployee(data.employee);
          setStage(STAGE.VERIFIED);
          return;
        } catch {
          sessionStorage.removeItem(tokenKey);
        }
      }
      try {
        const { data } = await api.get(
          `/otp/employee-info/${companySlug}/${employeeId}`,
        );
        setInfo(data);
        setStage(STAGE.CHANNEL);
      } catch (err) {
        setError(err.response?.data?.error || "Employee not found");
        setStage(STAGE.ERROR);
      }
    })();
  }, [companySlug, employeeId]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const sendOTP = async () => {
    setLoading(true);
    setError("");
    try {
      await api.post("/otp/send", { employeeId, companySlug, channel });
      setStage(STAGE.OTP);
      setCountdown(60);
      setOtpDigits(["", "", "", "", "", ""]);
      setTimeout(() => inputRefs.current[0]?.focus(), 120);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    const otp = otpDigits.join("");
    if (otp.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/otp/verify", {
        employeeId,
        companySlug,
        otp,
      });
      setEmployee(data.employee);
      if (data.verifyToken)
        sessionStorage.setItem(
          `vt_${companySlug}_${employeeId}`,
          data.verifyToken,
        );
      setStage(STAGE.VERIFIED);
    } catch (err) {
      setError(err.response?.data?.error || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDigit = (i, value) => {
    const cleaned = value.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[i] = cleaned;
    setOtpDigits(next);
    if (cleaned && i < 5) inputRefs.current[i + 1]?.focus();
  };
  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otpDigits[i] && i > 0)
      inputRefs.current[i - 1]?.focus();
    if (e.key === "Enter") verifyOTP();
  };
  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (text.length === 6) {
      setOtpDigits(text.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  const companyName = info?.company?.name || employee?.company?.name || "";

  // ── LOADING ──────────────────────────────────────────────────────────────
  if (stage === STAGE.LOADING)
    return (
      <PageShell cssVars={cssVars} center>
        <div className="text-center">
          <Spinner color={tc} size={40} className="mx-auto mb-3" />
          <div className="text-muted fw-500" style={{ fontSize: 14 }}>
            Verifying identity…
          </div>
        </div>
      </PageShell>
    );

  // ── ERROR ─────────────────────────────────────────────────────────────────
  if (stage === STAGE.ERROR)
    return (
      <PageShell cssVars={cssVars} center>
        <div
          className="bg-white rounded-4 p-5 text-center shadow-sm vp-anim"
          style={{ maxWidth: 360, width: "100%" }}
        >
          <div style={{ fontSize: 44 }} className="mb-3">
            🚫
          </div>
          <div
            className="fw-bold mb-2"
            style={{ fontSize: 18, color: "#111827" }}
          >
            Not Found
          </div>
          <div className="text-muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
            {error}
          </div>
        </div>
      </PageShell>
    );

  // ── CHANNEL ───────────────────────────────────────────────────────────────
  if (stage === STAGE.CHANNEL)
    return (
      <PageShell cssVars={cssVars} center>
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div
            className="bg-white rounded-4 overflow-hidden vp-anim"
            style={{
              boxShadow: "0 2px 8px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.05)",
            }}
          >
            {/* Card head */}
            <div
              className="px-4 pt-4 pb-3 border-bottom"
              style={{ background: "#fafbff" }}
            >
              <CompanyRow
                logo={logo}
                name={companyName}
                tc={tc}
                sub={`${info?.employeeId} · ${info?.name}`}
              />
              <div
                className="fw-bold mb-1"
                style={{ fontSize: 18, color: "#111827" }}
              >
                Verify Your Identity
              </div>
              <div
                className="text-muted"
                style={{ fontSize: 13, lineHeight: 1.5 }}
              >
                Choose how you'd like to receive your one-time code
              </div>
            </div>

            {/* Card body */}
            <div className="p-4">
              <div
                className="text-uppercase fw-bold text-secondary mb-2"
                style={{ fontSize: 11, letterSpacing: 1 }}
              >
                Delivery Method
              </div>

              {[
                {
                  value: "email",
                  label: "Email Address",
                  detail: info?.maskedEmail,
                  Icon: MdEmail,
                },
                {
                  value: "phone",
                  label: "Phone / SMS",
                  detail: info?.maskedPhone,
                  Icon: MdSmartphone,
                },
              ].map((opt) => (
                <div
                  key={opt.value}
                  className={`vp-radio-opt${channel === opt.value ? " active" : ""}`}
                  onClick={() => setChannel(opt.value)}
                >
                  <opt.Icon size={22} style={{ color: tc, flexShrink: 0 }} />
                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div
                      className="fw-semibold"
                      style={{ fontSize: 14, color: "#111827" }}
                    >
                      {opt.label}
                    </div>
                    <div
                      className="font-mono"
                      style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}
                    >
                      {opt.detail}
                    </div>
                  </div>
                  <div
                    className={`vp-radio-dot${channel === opt.value ? " active" : ""}`}
                  >
                    {channel === opt.value && (
                      <MdCheckCircle
                        size={12}
                        style={{ color: "#fff", margin: -1 }}
                      />
                    )}
                  </div>
                </div>
              ))}

              {error && <ErrBox className="mb-3">{error}</ErrBox>}

              <button
                className="vp-btn mt-2"
                onClick={sendOTP}
                disabled={loading}
                style={{ background: tc }}
              >
                {loading ? <Spinner /> : null}
                {loading ? "Sending…" : "Send Verification Code"}
              </button>

              <div
                className="d-flex align-items-center justify-content-center gap-1 mt-3 text-secondary"
                style={{ fontSize: 12 }}
              >
                <MdLock size={12} />
                Expires in 5 min · Single-use only
              </div>
            </div>
          </div>
        </div>
      </PageShell>
    );

  // ── OTP ───────────────────────────────────────────────────────────────────
  if (stage === STAGE.OTP)
    return (
      <PageShell cssVars={cssVars} center>
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div
            className="bg-white rounded-4 overflow-hidden vp-anim"
            style={{
              boxShadow: "0 2px 8px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.05)",
            }}
          >
            {/* Card head */}
            <div
              className="px-4 pt-4 pb-3 border-bottom"
              style={{ background: "#fafbff" }}
            >
              <CompanyRow
                logo={logo}
                name={companyName}
                tc={tc}
                sub={`${info?.employeeId} · ${info?.name}`}
              />
              <div
                className="fw-bold mb-1"
                style={{ fontSize: 18, color: "#111827" }}
              >
                Enter Your Code
              </div>
              <div
                className="text-muted"
                style={{ fontSize: 13, lineHeight: 1.5 }}
              >
                We sent a 6-digit code to your {channel}
              </div>
            </div>

            {/* Card body */}
            <div className="p-4">
              <div
                className="text-uppercase fw-bold text-secondary text-center mb-2"
                style={{ fontSize: 11, letterSpacing: 1 }}
              >
                Verification Code
              </div>

              <div className="vp-otp-wrap" onPaste={handlePaste}>
                {otpDigits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputRefs.current[i] = el)}
                    className={`vp-otp-box${d ? " filled" : ""}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={d}
                    onChange={(e) => handleDigit(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                  />
                ))}
              </div>

              {error && <ErrBox className="mt-3 mb-0">{error}</ErrBox>}

              <button
                className="vp-btn mt-4"
                onClick={verifyOTP}
                disabled={loading}
                style={{ background: tc }}
              >
                {loading ? <Spinner /> : null}
                {loading ? "Verifying…" : "Verify & Continue"}
              </button>

              {countdown > 0 ? (
                <div
                  className="text-center text-muted mt-3"
                  style={{ fontSize: 12, fontWeight: 500 }}
                >
                  Resend available in{" "}
                  <strong style={{ color: tc }}>{countdown}s</strong>
                </div>
              ) : (
                <button
                  className="vp-resend-btn mt-3"
                  onClick={() => {
                    setStage(STAGE.CHANNEL);
                    setError("");
                  }}
                >
                  <MdArrowBack
                    size={13}
                    style={{ verticalAlign: "middle", marginRight: 4 }}
                  />
                  Change Method / Resend
                </button>
              )}
            </div>
          </div>
        </div>
      </PageShell>
    );

  // ── VERIFIED ──────────────────────────────────────────────────────────────
  if (stage === STAGE.VERIFIED && employee) {
    const empTheme = employee.company?.themeColor || tc;
    const empCompany = employee.company?.name || companyName;
    const joinYear = employee.joiningDate
      ? new Date(employee.joiningDate).getFullYear()
      : new Date().getFullYear();
    const expYear = joinYear + 3;
    const initials = `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`;
    const empVars = {
      "--tc": empTheme,
      "--tc-tint": `${empTheme}12`,
      "--tc-ring": `${empTheme}30`,
      "--tc-shadow": `${empTheme}40`,
    };
    const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "—");

    return (
      <PageShell cssVars={empVars}>
        <div
          style={{ width: "100%", maxWidth: 560 }}
          className="d-flex flex-column gap-3"
        >
          {/* Verified badge */}
          <div className="text-center">
            <span
              className="d-inline-flex align-items-center gap-2 rounded-pill px-4 py-2 fw-semibold vp-anim"
              style={{
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                fontSize: 13,
                color: "#15803d",
              }}
            >
              <MdCheckCircle size={16} style={{ color: "#16a34a" }} />
              Identity Verified
            </span>
          </div>

          {/* ── ID Card — inline styles kept (pixel-perfect, dynamic theme) ── */}
          <div
            className="vp-id-card"
            style={{
              background: `linear-gradient(135deg, ${empTheme} 50%, ${empTheme}cc 100%)`,
            }}
          >
            {/* Gold strip */}
            <div
              style={{
                height: 4,
                background: `linear-gradient(90deg, transparent, ${ac}, transparent)`,
              }}
            />

            {/* Card header */}
            <div className="vp-id-head">
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {employee.company?.logo ? (
                  <img
                    src={employee.company.logo}
                    alt={empCompany}
                    style={{
                      height: 38,
                      maxWidth: 80,
                      objectFit: "contain",
                      borderRadius: 7,
                      background: "#fff",
                      padding: "3px 7px",
                    }}
                    onError={(e) => (e.target.style.display = "none")}
                  />
                ) : (
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 9,
                      background: `linear-gradient(135deg,${ac},${ac}99)`,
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
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 15,
                      lineHeight: 1.2,
                    }}
                  >
                    {empCompany}
                  </div>
                  <div
                    style={{
                      color: ac,
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "1.5px",
                      marginTop: 1,
                    }}
                  >
                    Official Employee ID
                  </div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    color: "rgba(255,255,255,.5)",
                    fontSize: 9,
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  Valid Thru
                </div>
                <div
                  style={{
                    color: ac,
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    fontWeight: 700,
                    marginTop: 2,
                  }}
                >
                  {String(joinYear).slice(2)}/{String(expYear).slice(2)}
                </div>
              </div>
            </div>

            <div className="vp-id-divider" style={{ background: ac }} />

            {/* Card body */}
            <div className="vp-id-body">
              <div style={{ flexShrink: 0 }}>
                {employee.profilePicture ? (
                  <img
                    src={employee.profilePicture}
                    alt="Photo"
                    className="vp-id-photo"
                    style={{ border: `2px solid ${ac}` }}
                  />
                ) : (
                  <div
                    className="vp-id-photo-placeholder"
                    style={{ border: `2px solid ${ac}`, color: ac }}
                  >
                    {initials}
                  </div>
                )}
                {employee.bloodGroup && (
                  <div
                    style={{
                      marginTop: 6,
                      background: "#dc2626",
                      color: "#fff",
                      fontSize: 9,
                      fontWeight: 800,
                      borderRadius: 5,
                      padding: "3px 0",
                      textAlign: "center",
                      fontFamily: "'JetBrains Mono',monospace",
                    }}
                  >
                    🩸 {employee.bloodGroup}
                  </div>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: 17,
                    lineHeight: 1.2,
                    marginBottom: 3,
                  }}
                >
                  {employee.firstName} {employee.lastName}
                </div>
                <div
                  style={{
                    color: ac,
                    fontSize: 10,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    marginBottom: 12,
                  }}
                >
                  {employee.jobTitle}
                </div>
                {[
                  { lbl: "Employee ID", val: employee.employeeId, mono: true },
                  { lbl: "Department", val: employee.department },
                  { lbl: "Joining Date", val: fmt(employee.joiningDate) },
                  { lbl: "CNIC", val: employee.cnic || "—", mono: true },
                ].map((r) => (
                  <div key={r.lbl} style={{ marginBottom: 7 }}>
                    <div
                      style={{
                        color: "rgba(255,255,255,.45)",
                        fontSize: 8,
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                        fontWeight: 700,
                      }}
                    >
                      {r.lbl}
                    </div>
                    <div
                      style={{
                        color: "rgba(255,255,255,.95)",
                        fontSize: 11,
                        fontWeight: 600,
                        fontFamily: r.mono
                          ? "'JetBrains Mono',monospace"
                          : "inherit",
                        marginTop: 1,
                      }}
                    >
                      {r.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Card footer */}
            <div className="vp-id-foot">
              <span className="vp-id-foot-mono">
                {employee.employeeId} · {empCompany.toUpperCase()}
              </span>
              <div
                style={{
                  width: 26,
                  height: 18,
                  background: `linear-gradient(135deg,${ac},rgba(255,255,255,.5))`,
                  borderRadius: 3,
                  border: "1px solid rgba(255,255,255,.2)",
                }}
              />
              <span
                style={{
                  fontSize: 8,
                  color: "rgba(255,255,255,.45)",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                Authorized Only
              </span>
            </div>
          </div>

          {/* ── Employee Details ── */}
          <div
            className="bg-white rounded-4 overflow-hidden vp-anim"
            style={{
              boxShadow: "0 2px 8px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.04)",
            }}
          >
            <div
              className="d-flex align-items-center gap-2 px-4 py-3 border-bottom"
              style={{ background: "#fafbff" }}
            >
              <span style={{ fontSize: 16 }}>👤</span>
              <span
                className="fw-bold"
                style={{ fontSize: 14, color: "#111827" }}
              >
                Employee Details
              </span>
            </div>
            <div className="p-4">
              <div className="row g-3">
                {[
                  {
                    lbl: "Full Name",
                    val: `${employee.firstName} ${employee.lastName}`,
                  },
                  { lbl: "Employee ID", val: employee.employeeId, mono: true },
                  { lbl: "Email", val: employee.email || "—" },
                  { lbl: "Phone", val: employee.phone || "—" },
                  { lbl: "CNIC", val: employee.cnic || "—", mono: true },
                  { lbl: "Date of Birth", val: fmt(employee.dob) },
                  { lbl: "Blood Group", val: employee.bloodGroup || "—" },
                  { lbl: "Department", val: employee.department },
                  { lbl: "Job Title", val: employee.jobTitle },
                  { lbl: "Joining Date", val: fmt(employee.joiningDate) },
                  { lbl: "CNIC Issue Date", val: fmt(employee.cnicIssueDate) },
                  { lbl: "CNIC Expiry", val: fmt(employee.cnicExpiryDate) },
                ].map((f) => (
                  <div key={f.lbl} className="col-6">
                    <div
                      className="text-uppercase fw-semibold text-secondary mb-1"
                      style={{ fontSize: 11, letterSpacing: ".7px" }}
                    >
                      {f.lbl}
                    </div>
                    <div
                      className={`fw-semibold${f.mono ? " font-mono" : ""}`}
                      style={{
                        fontSize: 13,
                        color: "#111827",
                        wordBreak: "break-word",
                      }}
                    >
                      {f.val}
                    </div>
                  </div>
                ))}
              </div>

              {employee.bio && (
                <div className="mt-4 pt-4 border-top">
                  <div
                    className="text-uppercase fw-semibold text-secondary mb-2"
                    style={{ fontSize: 11, letterSpacing: ".7px" }}
                  >
                    Bio
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#374151", lineHeight: 1.7 }}
                  >
                    {employee.bio}
                  </div>
                </div>
              )}

              {employee.emergencyContact?.name && (
                <div className="mt-4 pt-4 border-top">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <span style={{ fontSize: 14 }}>🚨</span>
                    <span
                      className="text-uppercase fw-bold"
                      style={{
                        fontSize: 11,
                        color: "#dc2626",
                        letterSpacing: ".7px",
                      }}
                    >
                      Emergency Contact
                    </span>
                  </div>
                  <div
                    className="rounded-3 p-3"
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                    }}
                  >
                    <div
                      className="fw-bold"
                      style={{ fontSize: 14, color: "#111827" }}
                    >
                      {employee.emergencyContact.name}
                    </div>
                    <div className="text-muted mt-1" style={{ fontSize: 12 }}>
                      {employee.emergencyContact.relation} ·{" "}
                      {employee.emergencyContact.phone}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Dependents ── */}
          {employee.dependents?.length > 0 && (
            <div
              className="bg-white rounded-4 overflow-hidden vp-anim"
              style={{
                boxShadow:
                  "0 2px 8px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.04)",
              }}
            >
              <div
                className="d-flex align-items-center gap-2 px-4 py-3 border-bottom"
                style={{ background: "#fafbff" }}
              >
                <span style={{ fontSize: 16 }}>👨‍👩‍👧‍👦</span>
                <span
                  className="fw-bold"
                  style={{ fontSize: 14, color: "#111827" }}
                >
                  Family & Dependents
                </span>
                <span
                  className="ms-auto rounded-pill fw-bold text-white px-3 py-1"
                  style={{ background: empTheme, fontSize: 12 }}
                >
                  {employee.dependents.length}
                </span>
              </div>
              <div className="p-4">
                {employee.dependents.map((dep, i) => {
                  const rel = dep.relation?.toLowerCase() || "";
                  const emoji =
                    rel.includes("son") || rel.includes("daugh")
                      ? "👶"
                      : rel.includes("spouse") ||
                          rel.includes("wife") ||
                          rel.includes("husband")
                        ? "💑"
                        : rel.includes("parent") ||
                            rel.includes("father") ||
                            rel.includes("mother")
                          ? "👴"
                          : "👤";
                  return (
                    <div key={i} className="vp-dep-item">
                      <div
                        className="d-flex align-items-center justify-content-center rounded-circle bg-light flex-shrink-0"
                        style={{ width: 40, height: 40, fontSize: 18 }}
                      >
                        {emoji}
                      </div>
                      <div className="flex-grow-1" style={{ minWidth: 0 }}>
                        <div
                          className="fw-semibold"
                          style={{ fontSize: 14, color: "#111827" }}
                        >
                          {dep.name}
                        </div>
                        <div
                          className="text-uppercase fw-semibold text-secondary mt-1"
                          style={{ fontSize: 11, letterSpacing: ".5px" }}
                        >
                          {dep.relation}
                        </div>
                      </div>
                      <div className="text-end flex-shrink-0">
                        {dep.dob && (
                          <div
                            className="font-mono text-secondary"
                            style={{ fontSize: 11 }}
                          >
                            DOB: {fmt(dep.dob)}
                          </div>
                        )}
                        {dep.cnic && (
                          <div
                            className="font-mono text-secondary mt-1"
                            style={{ fontSize: 11 }}
                          >
                            {dep.cnic}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {employee.dependents?.length === 0 && (
            <div
              className="bg-white rounded-4 text-center p-5 vp-anim"
              style={{ boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}
            >
              <MdPeople size={32} className="text-secondary mb-2" />
              <div className="text-muted fw-500" style={{ fontSize: 13 }}>
                No dependents registered
              </div>
            </div>
          )}

          {/* Page footer */}
          <div
            className="text-center text-secondary pb-2"
            style={{ fontSize: 12 }}
          >
            <MdLock
              size={12}
              style={{ verticalAlign: "middle", marginRight: 4 }}
            />
            Verified · {empCompany} HR Portal
          </div>
        </div>
      </PageShell>
    );
  }

  return null;
}

// ─── Page shell ───────────────────────────────────────────────────────────────
function PageShell({ children, cssVars, center }) {
  return (
    <div
      className={`vp d-flex ${center ? "align-items-center" : "align-items-start"} justify-content-center`}
      style={{
        minHeight: "100vh",
        background: "#f5f6fa",
        padding: "32px 16px 48px",
        ...cssVars,
      }}
    >
      <style>{CSS}</style>
      {children}
    </div>
  );
}

// ─── Company row ──────────────────────────────────────────────────────────────
function CompanyRow({ logo, name, tc, sub }) {
  return (
    <div
      className="d-flex align-items-center gap-3 rounded-3 p-3 mb-3 border"
      style={{ background: "#f8faff", borderColor: "#e8edf5" }}
    >
      <div
        className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
        style={{ width: 36, height: 36, background: `${tc}15` }}
      >
        {logo ? (
          <img
            src={logo}
            alt={name}
            style={{ height: 28, maxWidth: 54, objectFit: "contain" }}
            onError={(e) => (e.target.style.display = "none")}
          />
        ) : (
          <MdLock size={18} style={{ color: tc }} />
        )}
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="fw-bold" style={{ fontSize: 13, color: "#111827" }}>
          {name}
        </div>
        <div className="font-mono text-secondary mt-1" style={{ fontSize: 11 }}>
          {sub}
        </div>
      </div>
    </div>
  );
}

// ─── Error box ────────────────────────────────────────────────────────────────
function ErrBox({ children, className = "" }) {
  return (
    <div
      className={`d-flex align-items-start gap-2 rounded-2 px-3 py-2 vp-anim ${className}`}
      style={{
        background: "#fef2f2",
        border: "1px solid #fecaca",
        fontSize: 13,
        color: "#b91c1c",
        fontWeight: 500,
        lineHeight: 1.4,
      }}
    >
      <MdWarning size={16} style={{ flexShrink: 0, marginTop: 1 }} />
      {children}
    </div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
function Spinner({ size = 16, color = "#fff", className = "" }) {
  return (
    <span
      className={className}
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: "50%",
        flexShrink: 0,
        border: `${size <= 20 ? 2 : 3}px solid ${color === "#fff" ? "rgba(255,255,255,.3)" : "#e5e7eb"}`,
        borderTopColor: color,
        animation: "vp-rotate .7s linear infinite",
      }}
    />
  );
}
