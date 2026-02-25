import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const api = axios.create({ baseURL: "/api" });

const STAGE = {
  LOADING: "loading",
  CHANNEL: "channel",
  OTP: "otp",
  VERIFIED: "verified",
  ERROR: "error",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap');

  .vp * { box-sizing: border-box; font-family: 'Inter', sans-serif; }

  .vp {
    min-height: 100vh;
    background: #f5f6fa;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 32px 16px 48px;
  }

  .vp-center {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* ── Card ── */
  .vp-card {
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 2px 8px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.05);
    overflow: hidden;
    width: 100%;
    animation: vp-up .3s ease-out;
  }
  @keyframes vp-up {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── Card header band ── */
  .vp-card-head {
    padding: 24px 28px 20px;
    border-bottom: 1px solid #f1f5f9;
    background: #fafbff;
  }

  .vp-card-body { padding: 24px 28px 28px; }

  /* ── Company row ── */
  .vp-company-row {
    display: flex; align-items: center; gap: 12px;
    background: #f8faff; border: 1px solid #e8edf5;
    border-radius: 10px; padding: 10px 14px;
    margin-bottom: 20px;
  }
  .vp-company-icon {
    width: 36px; height: 36px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; flex-shrink: 0;
  }
  .vp-company-name { font-size: 13px; font-weight: 700; color: #111827; }
  .vp-company-sub  { font-size: 11px; color: #6b7280; margin-top: 1px; font-family: 'JetBrains Mono', monospace; }

  /* ── Step title ── */
  .vp-step-title { font-size: 18px; font-weight: 700; color: #111827; margin-bottom: 4px; }
  .vp-step-sub   { font-size: 13px; color: #6b7280; margin-bottom: 22px; line-height: 1.5; }

  /* ── Section label ── */
  .vp-sec-lbl {
    font-size: 11px; font-weight: 700; color: #6b7280;
    text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;
  }

  /* ── Radio options ── */
  .vp-radio-opt {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 16px; border: 1.5px solid #e5e7eb;
    border-radius: 10px; cursor: pointer; margin-bottom: 8px;
    background: #fff; transition: all .15s;
  }
  .vp-radio-opt:hover { border-color: var(--tc); background: var(--tc-tint); }
  .vp-radio-opt.active { border-color: var(--tc); background: var(--tc-tint); }
  .vp-radio-icon { font-size: 20px; flex-shrink: 0; }
  .vp-radio-lbl  { font-size: 14px; font-weight: 600; color: #111827; }
  .vp-radio-det  { font-size: 12px; color: #6b7280; font-family: 'JetBrains Mono', monospace; margin-top: 2px; }
  .vp-radio-dot  {
    width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0; margin-left: auto;
    border: 2px solid #d1d5db; display: flex; align-items: center; justify-content: center;
    transition: all .15s;
  }
  .vp-radio-dot.active { background: var(--tc); border-color: var(--tc); }

  /* ── OTP inputs ── */
  .vp-otp-wrap { display: flex; gap: 8px; justify-content: center; margin-bottom: 6px; }
  .vp-otp-box {
    width: 50px; height: 58px; border: 1.5px solid #e5e7eb;
    border-radius: 10px; text-align: center;
    font-size: 24px; font-weight: 700;
    font-family: 'JetBrains Mono', monospace;
    color: #111827; background: #f9fafb;
    outline: none; transition: all .15s; cursor: text;
  }
  .vp-otp-box:focus   { border-color: var(--tc); background: var(--tc-tint); box-shadow: 0 0 0 3px var(--tc-ring); }
  .vp-otp-box.filled  { border-color: var(--tc); background: var(--tc-tint); }

  /* ── Button ── */
  .vp-btn {
    width: 100%; padding: 12px; border: none; border-radius: 10px;
    font-size: 14px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    font-family: 'Inter', sans-serif; transition: all .15s;
    color: #fff;
  }
  .vp-btn:hover:not(:disabled) { filter: brightness(1.08); transform: translateY(-1px); box-shadow: 0 4px 14px var(--tc-shadow); }
  .vp-btn:disabled { opacity: .6; cursor: not-allowed; transform: none; }

  /* ── Error ── */
  .vp-err {
    display: flex; align-items: flex-start; gap: 9px;
    background: #fef2f2; border: 1px solid #fecaca;
    border-radius: 8px; padding: 10px 13px; margin-bottom: 16px;
    font-size: 13px; color: #b91c1c; font-weight: 500; line-height: 1.4;
    animation: vp-up .2s ease-out;
  }

  /* ── Spinner ── */
  .vp-spin {
    width: 16px; height: 16px; border-radius: 50%; flex-shrink: 0;
    border: 2px solid rgba(255,255,255,.3); border-top-color: #fff;
    animation: vp-rotate .7s linear infinite;
  }
  @keyframes vp-rotate { to { transform: rotate(360deg); } }

  /* ── Resend ── */
  .vp-resend-timer { font-size: 12px; color: #6b7280; font-weight: 500; text-align: center; margin-top: 16px; }
  .vp-resend-btn {
    background: none; border: none; font-size: 13px; font-weight: 600;
    cursor: pointer; font-family: 'Inter', sans-serif; margin-top: 16px;
    display: block; width: 100%; text-align: center;
    padding: 8px; border-radius: 8px; transition: background .15s;
  }
  .vp-resend-btn:hover { background: #f1f5f9; }

  /* ── Verified layout ── */
  .vp-verified-wrap {
    width: 100%; max-width: 560px;
    display: flex; flex-direction: column; gap: 16px;
  }

  /* ── ID Card ── */
  .vp-id-card {
    border-radius: 16px; overflow: hidden;
    box-shadow: 0 4px 20px rgba(0,0,0,.12), 0 0 0 1px rgba(0,0,0,.06);
  }
  .vp-id-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 22px 14px;
  }
  .vp-id-divider { height: 1px; margin: 0 22px; opacity: .25; }
  .vp-id-body { display: flex; gap: 18px; padding: 16px 22px 18px; }
  .vp-id-photo {
    width: 90px; height: 112px; border-radius: 10px;
    object-fit: cover; flex-shrink: 0;
  }
  .vp-id-photo-placeholder {
    width: 90px; height: 112px; border-radius: 10px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 30px; font-weight: 800; background: rgba(255,255,255,.15);
  }
  .vp-id-foot {
    display: flex; align-items: center; justify-content: space-between;
    padding: 9px 22px; background: rgba(0,0,0,.22);
  }
  .vp-id-foot-mono { font-family: 'JetBrains Mono', monospace; font-size: 9px; color: rgba(255,255,255,.55); letter-spacing: 1.5px; }

  /* ── Detail card ── */
  .vp-detail-card {
    background: #fff; border-radius: 14px;
    box-shadow: 0 2px 8px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.04);
    overflow: hidden; animation: vp-up .35s ease-out;
  }
  .vp-detail-head {
    display: flex; align-items: center; gap: 10px;
    padding: 16px 20px; border-bottom: 1px solid #f1f5f9;
    background: #fafbff;
  }
  .vp-detail-title { font-size: 14px; font-weight: 700; color: #111827; }
  .vp-detail-body  { padding: 20px; }

  /* ── Field grid ── */
  .vp-field-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 16px 24px;
  }
  .vp-field-lbl { font-size: 11px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: .7px; margin-bottom: 3px; }
  .vp-field-val { font-size: 13px; font-weight: 600; color: #111827; word-break: break-word; }

  /* ── Dependent card ── */
  .vp-dep-item {
    display: flex; align-items: center; gap: 14px;
    padding: 12px 16px; border: 1px solid #e5e7eb;
    border-radius: 10px; margin-bottom: 8px; background: #fafbff;
  }
  .vp-dep-avatar {
    width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center; font-size: 18px;
    background: #f1f5f9;
  }
  .vp-dep-name { font-size: 14px; font-weight: 600; color: #111827; }
  .vp-dep-rel  { font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: .5px; margin-top: 2px; }
  .vp-dep-dob  { font-size: 11px; color: #6b7280; font-family: 'JetBrains Mono', monospace; }

  /* ── Verified badge ── */
  .vp-verified-badge {
    display: inline-flex; align-items: center; gap: 7px;
    background: #f0fdf4; border: 1px solid #bbf7d0;
    border-radius: 999px; padding: 7px 18px;
    font-size: 13px; font-weight: 600; color: #15803d;
    margin-bottom: 20px; animation: vp-up .25s ease-out;
  }

  /* ── Footer note ── */
  .vp-page-footer { text-align: center; font-size: 12px; color: #9ca3af; padding: 8px 0 4px; }

  /* ── Loading ── */
  .vp-loading-spin {
    width: 40px; height: 40px; border-radius: 50%;
    border: 3px solid #e5e7eb; border-top-color: #1d4ed8;
    animation: vp-rotate .8s linear infinite; margin: 0 auto 16px;
  }
  .vp-loading-txt { font-size: 14px; color: #6b7280; font-weight: 500; text-align: center; }

  /* ── Security note ── */
  .vp-sec-note { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 14px; font-size: 12px; color: #9ca3af; }

  @media (max-width: 480px) {
    .vp-field-grid { grid-template-columns: 1fr; }
    .vp-otp-box { width: 42px; height: 52px; font-size: 20px; }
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

  // ── LOADING ──
  if (stage === STAGE.LOADING)
    return (
      <div className="vp" style={{ ...cssVars, alignItems: "center" }}>
        <style>{CSS}</style>
        <div>
          <div className="vp-loading-spin" />
          <div className="vp-loading-txt">Verifying identity…</div>
        </div>
      </div>
    );

  // ── ERROR ──
  if (stage === STAGE.ERROR)
    return (
      <div className="vp" style={{ ...cssVars, alignItems: "center" }}>
        <style>{CSS}</style>
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: "40px 36px",
            textAlign: "center",
            maxWidth: 360,
            width: "100%",
            boxShadow: "0 2px 8px rgba(0,0,0,.07), 0 0 0 1px rgba(0,0,0,.05)",
          }}
        >
          <div style={{ fontSize: 44, marginBottom: 16 }}>🚫</div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#111827",
              marginBottom: 8,
            }}
          >
            Not Found
          </div>
          <div style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6 }}>
            {error}
          </div>
        </div>
      </div>
    );

  // ── CHANNEL ──
  if (stage === STAGE.CHANNEL)
    return (
      <div className="vp" style={{ ...cssVars, alignItems: "center" }}>
        <style>{CSS}</style>
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div className="vp-card">
            {/* Header */}
            <div className="vp-card-head">
              <CompanyRow
                logo={logo}
                name={companyName}
                tc={tc}
                sub={`${info?.employeeId} · ${info?.name}`}
              />
              <div className="vp-step-title">Verify Your Identity</div>
              <div className="vp-step-sub">
                Choose how you'd like to receive your one-time code
              </div>
            </div>

            <div className="vp-card-body">
              <div className="vp-sec-lbl">Delivery Method</div>

              {[
                {
                  value: "email",
                  label: "Email Address",
                  detail: info?.maskedEmail,
                  icon: "✉️",
                },
                {
                  value: "phone",
                  label: "Phone / SMS",
                  detail: info?.maskedPhone,
                  icon: "📱",
                },
              ].map((opt) => (
                <div
                  key={opt.value}
                  className={`vp-radio-opt${channel === opt.value ? " active" : ""}`}
                  onClick={() => setChannel(opt.value)}
                >
                  <span className="vp-radio-icon">{opt.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="vp-radio-lbl">{opt.label}</div>
                    <div className="vp-radio-det">{opt.detail}</div>
                  </div>
                  <div
                    className={`vp-radio-dot${channel === opt.value ? " active" : ""}`}
                  >
                    {channel === opt.value && (
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        fill="none"
                      >
                        <path
                          d="M2 5l2.5 2.5L8 3"
                          stroke="#fff"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              ))}

              {error && <ErrBox>{error}</ErrBox>}

              <button
                className="vp-btn"
                onClick={sendOTP}
                disabled={loading}
                style={{ background: tc, marginTop: 8 }}
              >
                {loading && <span className="vp-spin" />}
                {loading ? "Sending…" : "Send Verification Code"}
              </button>

              <div className="vp-sec-note">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9ca3af"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Expires in 5 min · Single-use only
              </div>
            </div>
          </div>
        </div>
      </div>
    );

  // ── OTP ──
  if (stage === STAGE.OTP)
    return (
      <div className="vp" style={{ ...cssVars, alignItems: "center" }}>
        <style>{CSS}</style>
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div className="vp-card">
            <div className="vp-card-head">
              <CompanyRow
                logo={logo}
                name={companyName}
                tc={tc}
                sub={`${info?.employeeId} · ${info?.name}`}
              />
              <div className="vp-step-title">Enter Your Code</div>
              <div className="vp-step-sub">
                We sent a 6-digit code to your {channel}
              </div>
            </div>

            <div className="vp-card-body">
              <div className="vp-sec-lbl" style={{ textAlign: "center" }}>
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

              {error && <ErrBox style={{ marginTop: 14 }}>{error}</ErrBox>}

              <button
                className="vp-btn"
                onClick={verifyOTP}
                disabled={loading}
                style={{ background: tc, marginTop: 18 }}
              >
                {loading && <span className="vp-spin" />}
                {loading ? "Verifying…" : "Verify & Continue"}
              </button>

              {countdown > 0 ? (
                <div className="vp-resend-timer">
                  Resend available in{" "}
                  <strong style={{ color: tc }}>{countdown}s</strong>
                </div>
              ) : (
                <button
                  className="vp-resend-btn"
                  style={{ color: tc }}
                  onClick={() => {
                    setStage(STAGE.CHANNEL);
                    setError("");
                  }}
                >
                  ← Change Method / Resend
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );

  // ── VERIFIED ──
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
      <div className="vp" style={{ ...empVars }}>
        <style>{CSS}</style>
        <div className="vp-verified-wrap">
          {/* Verified badge */}
          <div style={{ textAlign: "center" }}>
            <span className="vp-verified-badge">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#15803d"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Identity Verified
            </span>
          </div>

          {/* ── ID Card ── */}
          <div
            className="vp-id-card"
            style={{
              background: `linear-gradient(135deg, ${empTheme} 0%, ${empTheme}cc 100%)`,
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

          {/* ── Full Details ── */}
          <div className="vp-detail-card">
            <div className="vp-detail-head">
              <span style={{ fontSize: 16 }}>👤</span>
              <span className="vp-detail-title">Employee Details</span>
            </div>
            <div className="vp-detail-body">
              <div className="vp-field-grid">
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
                  <div key={f.lbl}>
                    <div className="vp-field-lbl">{f.lbl}</div>
                    <div
                      className="vp-field-val"
                      style={{
                        fontFamily: f.mono
                          ? "'JetBrains Mono',monospace"
                          : "inherit",
                      }}
                    >
                      {f.val}
                    </div>
                  </div>
                ))}
              </div>

              {employee.bio && (
                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 18,
                    borderTop: "1px solid #f1f5f9",
                  }}
                >
                  <div className="vp-field-lbl" style={{ marginBottom: 6 }}>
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
                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 18,
                    borderTop: "1px solid #f1f5f9",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      marginBottom: 10,
                    }}
                  >
                    <span style={{ fontSize: 14 }}>🚨</span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#dc2626",
                        textTransform: "uppercase",
                        letterSpacing: ".7px",
                      }}
                    >
                      Emergency Contact
                    </span>
                  </div>
                  <div
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: 10,
                      padding: "12px 14px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#111827",
                      }}
                    >
                      {employee.emergencyContact.name}
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#6b7280", marginTop: 3 }}
                    >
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
            <div className="vp-detail-card">
              <div className="vp-detail-head">
                <span style={{ fontSize: 16 }}>👨‍👩‍👧‍👦</span>
                <span className="vp-detail-title">Family & Dependents</span>
                <span
                  style={{
                    marginLeft: "auto",
                    background: empTheme,
                    color: "#fff",
                    borderRadius: 20,
                    padding: "2px 10px",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {employee.dependents.length}
                </span>
              </div>
              <div className="vp-detail-body">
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
                      <div className="vp-dep-avatar">{emoji}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="vp-dep-name">{dep.name}</div>
                        <div className="vp-dep-rel">{dep.relation}</div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        {dep.dob && (
                          <div className="vp-dep-dob">DOB: {fmt(dep.dob)}</div>
                        )}
                        {dep.cnic && (
                          <div
                            style={{
                              fontSize: 11,
                              color: "#9ca3af",
                              fontFamily: "'JetBrains Mono',monospace",
                              marginTop: 3,
                            }}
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
            <div className="vp-detail-card">
              <div style={{ padding: "28px", textAlign: "center" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>👨‍👩‍👧‍👦</div>
                <div
                  style={{ fontSize: 13, color: "#6b7280", fontWeight: 500 }}
                >
                  No dependents registered
                </div>
              </div>
            </div>
          )}

          <div className="vp-page-footer">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#9ca3af"
              strokeWidth="2"
              strokeLinecap="round"
              style={{
                display: "inline",
                marginRight: 5,
                verticalAlign: "middle",
              }}
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Verified · {empCompany} HR Portal
          </div>
        </div>
      </div>
    );
  }

  return null;
}

/* ── Shared components ── */

function CompanyRow({ logo, name, tc, sub }) {
  return (
    <div className="vp-company-row">
      <div className="vp-company-icon" style={{ background: `${tc}15` }}>
        {logo ? (
          <img
            src={logo}
            alt={name}
            style={{ height: 28, maxWidth: 54, objectFit: "contain" }}
            onError={(e) => (e.target.style.display = "none")}
          />
        ) : (
          <span style={{ fontSize: 16 }}>🔐</span>
        )}
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="vp-company-name">{name}</div>
        <div className="vp-company-sub">{sub}</div>
      </div>
    </div>
  );
}

function ErrBox({ children, style }) {
  return (
    <div className="vp-err" style={style}>
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#b91c1c"
        strokeWidth="2.5"
        strokeLinecap="round"
        style={{ flexShrink: 0, marginTop: 1 }}
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      {children}
    </div>
  );
}
