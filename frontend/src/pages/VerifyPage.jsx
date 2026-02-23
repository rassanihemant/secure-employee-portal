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

  const themeColor = info?.company?.themeColor || "#1a3a6b";
  const accentColor = "#c9a84c";
  const companyLogo = info?.company?.logo || "";

  useEffect(() => {
    const init = async () => {
      // 1. Check if we already have a valid verify token from a previous OTP in this session
      const tokenKey = `vt_${companySlug}_${employeeId}`;
      const savedToken = sessionStorage.getItem(tokenKey);

      if (savedToken) {
        try {
          const { data } = await api.get(
            `/otp/resume/${companySlug}/${employeeId}`,
            { headers: { Authorization: `Bearer ${savedToken}` } },
          );
          setEmployee(data.employee);
          setStage(STAGE.VERIFIED);
          return; // Skip OTP entirely
        } catch {
          // Token expired or invalid — clear it and fall through to OTP
          sessionStorage.removeItem(tokenKey);
        }
      }

      // 2. No valid token — load masked info and show OTP screen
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
    };
    init();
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
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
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
      // Save token to sessionStorage so page refresh skips OTP
      if (data.verifyToken) {
        const tokenKey = `vt_${companySlug}_${employeeId}`;
        sessionStorage.setItem(tokenKey, data.verifyToken);
      }
      setStage(STAGE.VERIFIED);
    } catch (err) {
      setError(err.response?.data?.error || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleDigit = (index, value) => {
    const cleaned = value.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    if (cleaned && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0)
      inputRefs.current[index - 1]?.focus();
    if (e.key === "Enter") verifyOTP();
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (text.length === 6) {
      setOtpDigits(text.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  if (stage === STAGE.LOADING)
    return (
      <PageWrap color="#1a3a6b">
        <div style={{ textAlign: "center", color: "white" }}>
          <Spinner size={48} />
          <p style={{ marginTop: 16, opacity: 0.8 }}>Loading...</p>
        </div>
      </PageWrap>
    );

  if (stage === STAGE.ERROR)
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

  if (stage === STAGE.CHANNEL)
    return (
      <PageWrap color={themeColor}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <OTPCard>
            <OTPHeader
              themeColor={themeColor}
              info={info}
              companyLogo={companyLogo}
              title="Identity Verification"
              subtitle="Scan successful — verify your identity to view full details"
            />
            <div style={{ padding: 24 }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  marginBottom: 20,
                }}
              >
                {[
                  {
                    value: "email",
                    label: "Email",
                    detail: info?.maskedEmail,
                    icon: "📧",
                  },
                  {
                    value: "phone",
                    label: "Phone / SMS",
                    detail: info?.maskedPhone,
                    icon: "📱",
                  },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "14px 16px",
                      border: `2px solid ${channel === opt.value ? themeColor : "#e2e8f0"}`,
                      borderRadius: 10,
                      cursor: "pointer",
                      background:
                        channel === opt.value ? `${themeColor}08` : "white",
                      transition: "all 0.15s",
                    }}
                  >
                    <input
                      type="radio"
                      name="channel"
                      value={opt.value}
                      checked={channel === opt.value}
                      onChange={() => setChannel(opt.value)}
                      style={{ display: "none" }}
                    />
                    <span style={{ fontSize: 20 }}>{opt.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 14,
                          color: "#0f172a",
                        }}
                      >
                        {opt.label}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#94a3b8",
                          fontFamily: "monospace",
                        }}
                      >
                        {opt.detail}
                      </div>
                    </div>
                    {channel === opt.value && (
                      <div
                        style={{
                          width: 20,
                          height: 20,
                          background: themeColor,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        ✓
                      </div>
                    )}
                  </label>
                ))}
              </div>
              {error && <ErrBox>{error}</ErrBox>}
              <OTPBtn onClick={sendOTP} loading={loading} color={themeColor}>
                Send OTP →
              </OTPBtn>
              <p
                style={{
                  textAlign: "center",
                  marginTop: 12,
                  fontSize: 11,
                  color: "#94a3b8",
                }}
              >
                🔒 Expires in 5 min · Single use only
              </p>
            </div>
          </OTPCard>
        </div>
      </PageWrap>
    );

  if (stage === STAGE.OTP)
    return (
      <PageWrap color={themeColor}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <OTPCard>
            <OTPHeader
              themeColor={themeColor}
              info={info}
              companyLogo={companyLogo}
              title="Enter OTP Code"
              subtitle={`6-digit code sent to your ${channel}`}
            />
            <div style={{ padding: 24 }}>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  justifyContent: "center",
                  marginBottom: 24,
                }}
                onPaste={handlePaste}
              >
                {otpDigits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputRefs.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={d}
                    onChange={(e) => handleDigit(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    style={{
                      width: 46,
                      height: 56,
                      border: `2px solid ${d ? themeColor : "#e2e8f0"}`,
                      borderRadius: 10,
                      textAlign: "center",
                      fontSize: 24,
                      fontWeight: 800,
                      fontFamily: "monospace",
                      outline: "none",
                      background: d ? `${themeColor}08` : "#f8faff",
                      color: "#0f172a",
                      transition: "all 0.15s",
                    }}
                  />
                ))}
              </div>
              {error && <ErrBox>{error}</ErrBox>}
              <OTPBtn onClick={verifyOTP} loading={loading} color={themeColor}>
                Verify & View Details ✓
              </OTPBtn>
              <div style={{ textAlign: "center", marginTop: 16 }}>
                {countdown > 0 ? (
                  <p style={{ fontSize: 12, color: "#94a3b8" }}>
                    Resend in{" "}
                    <strong style={{ color: themeColor }}>{countdown}s</strong>
                  </p>
                ) : (
                  <button
                    onClick={() => {
                      setStage(STAGE.CHANNEL);
                      setError("");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: themeColor,
                      fontWeight: 700,
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    ← Change Method / Resend
                  </button>
                )}
              </div>
            </div>
          </OTPCard>
        </div>
      </PageWrap>
    );

  if (stage === STAGE.VERIFIED && employee) {
    const companyName = employee.company?.name || "Company";
    const empTheme = employee.company?.themeColor || themeColor;
    const joinYear = employee.joiningDate
      ? new Date(employee.joiningDate).getFullYear()
      : new Date().getFullYear();
    const expYear = joinYear + 3;
    const initials = `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`;

    return (
      <PageWrap color={empTheme}>
        <div style={{ width: "100%", maxWidth: 520 }}>
          {/* Verified Badge */}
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
              ✅ Identity Verified
            </span>
          </div>

          {/* ─── EMPLOYEE FULL DETAILS CARD ─── */}
          <div
            style={{
              background: `linear-gradient(145deg, ${empTheme} 0%, ${empTheme}dd 100%)`,
              borderRadius: 18,
              overflow: "hidden",
              boxShadow: "0 24px 64px rgba(0,0,0,0.4)",
              fontFamily: "Arial, sans-serif",
              marginBottom: 16,
            }}
          >
            <div
              style={{
                height: 5,
                background: `linear-gradient(90deg, ${accentColor}, #fff8, ${accentColor})`,
              }}
            />

            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 20px 12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {employee.company?.logo ? (
                  <img
                    src={employee.company.logo}
                    alt={companyName}
                    style={{
                      height: 38,
                      maxWidth: 80,
                      objectFit: "contain",
                      borderRadius: 6,
                      background: "white",
                      padding: "3px 6px",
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

            {/* Photo + Info */}
            <div
              style={{ display: "flex", gap: 16, padding: "14px 20px 16px" }}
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
                  { label: "CNIC", value: employee.cnic },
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

          {/* ─── FULL EMPLOYEE DETAILS SECTION ─── */}
          <div
            style={{
              background: "rgba(255,255,255,0.08)",
              backdropFilter: "blur(8px)",
              borderRadius: 14,
              padding: 20,
              marginBottom: 16,
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <h3
              style={{
                color: "white",
                fontWeight: 800,
                fontSize: 14,
                marginBottom: 14,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              👤 Full Employee Details
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px 20px",
              }}
            >
              {[
                {
                  label: "Full Name",
                  value: `${employee.firstName} ${employee.lastName}`,
                },
                {
                  label: "Employee ID",
                  value: employee.employeeId,
                  mono: true,
                },
                { label: "Email", value: employee.email },
                { label: "Phone", value: employee.phone },
                { label: "CNIC", value: employee.cnic || "—", mono: true },
                {
                  label: "Date of Birth",
                  value: employee.dob
                    ? new Date(employee.dob).toLocaleDateString("en-GB")
                    : "—",
                },
                { label: "Blood Group", value: employee.bloodGroup || "—" },
                { label: "Department", value: employee.department },
                { label: "Job Title", value: employee.jobTitle },
                {
                  label: "Joining Date",
                  value: employee.joiningDate
                    ? new Date(employee.joiningDate).toLocaleDateString("en-GB")
                    : "—",
                },
                {
                  label: "CNIC Issue Date",
                  value: employee.cnicIssueDate
                    ? new Date(employee.cnicIssueDate).toLocaleDateString(
                        "en-GB",
                      )
                    : "—",
                },
                {
                  label: "CNIC Expiry",
                  value: employee.cnicExpiryDate
                    ? new Date(employee.cnicExpiryDate).toLocaleDateString(
                        "en-GB",
                      )
                    : "—",
                },
              ].map((row) => (
                <div key={row.label}>
                  <div
                    style={{
                      fontSize: 10,
                      color: "rgba(255,255,255,0.45)",
                      textTransform: "uppercase",
                      letterSpacing: "0.8px",
                      fontWeight: 700,
                      marginBottom: 2,
                    }}
                  >
                    {row.label}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "white",
                      fontWeight: 600,
                      fontFamily: row.mono ? "monospace" : "inherit",
                    }}
                  >
                    {row.value}
                  </div>
                </div>
              ))}
            </div>

            {employee.bio && (
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 14,
                  borderTop: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    color: "rgba(255,255,255,0.45)",
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                    fontWeight: 700,
                    marginBottom: 4,
                  }}
                >
                  Bio
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.8)",
                    lineHeight: 1.6,
                  }}
                >
                  {employee.bio}
                </div>
              </div>
            )}

            {employee.emergencyContact?.name && (
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 14,
                  borderTop: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    color: "#ef4444",
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  🚨 Emergency Contact
                </div>
                <div
                  style={{
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.3)",
                    borderRadius: 8,
                    padding: "10px 14px",
                  }}
                >
                  <div
                    style={{ fontSize: 13, color: "white", fontWeight: 700 }}
                  >
                    {employee.emergencyContact.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,0.65)",
                      marginTop: 2,
                    }}
                  >
                    {employee.emergencyContact.relation} ·{" "}
                    {employee.emergencyContact.phone}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ─── FAMILY TREE / DEPENDENTS ─── */}
          {employee.dependents && employee.dependents.length > 0 && (
            <div
              style={{
                background: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(8px)",
                borderRadius: 14,
                padding: 20,
                marginBottom: 16,
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              <h3
                style={{
                  color: "white",
                  fontWeight: 800,
                  fontSize: 14,
                  marginBottom: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                👨‍👩‍👧‍👦 Family Tree &amp; Dependents{" "}
                <span
                  style={{
                    background: accentColor,
                    color: "#1a1a2e",
                    borderRadius: 20,
                    padding: "1px 8px",
                    fontSize: 12,
                  }}
                >
                  {employee.dependents.length}
                </span>
              </h3>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                {employee.dependents.map((dep, i) => (
                  <div
                    key={i}
                    style={{
                      background: "rgba(255,255,255,0.08)",
                      borderRadius: 10,
                      padding: "12px 16px",
                      border: "1px solid rgba(255,255,255,0.12)",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: `linear-gradient(135deg, ${accentColor}33, ${accentColor}66)`,
                        border: `1.5px solid ${accentColor}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 16,
                        flexShrink: 0,
                      }}
                    >
                      {dep.relation?.toLowerCase().includes("son") ||
                      dep.relation?.toLowerCase().includes("daugh")
                        ? "👶"
                        : dep.relation?.toLowerCase().includes("spouse") ||
                            dep.relation?.toLowerCase().includes("wife") ||
                            dep.relation?.toLowerCase().includes("husband")
                          ? "💑"
                          : dep.relation?.toLowerCase().includes("parent") ||
                              dep.relation?.toLowerCase().includes("father") ||
                              dep.relation?.toLowerCase().includes("mother")
                            ? "👴"
                            : "👤"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          color: "white",
                          fontWeight: 700,
                          fontSize: 13,
                        }}
                      >
                        {dep.name}
                      </div>
                      <div
                        style={{
                          color: accentColor,
                          fontSize: 11,
                          fontWeight: 600,
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {dep.relation}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      {dep.dob && (
                        <div
                          style={{
                            color: "rgba(255,255,255,0.6)",
                            fontSize: 11,
                          }}
                        >
                          DOB: {new Date(dep.dob).toLocaleDateString("en-GB")}
                        </div>
                      )}
                      {dep.cnic && (
                        <div
                          style={{
                            color: "rgba(255,255,255,0.5)",
                            fontSize: 10,
                            fontFamily: "monospace",
                            marginTop: 2,
                          }}
                        >
                          {dep.cnic}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {employee.dependents?.length === 0 && (
            <div
              style={{
                background: "rgba(255,255,255,0.06)",
                borderRadius: 14,
                padding: 18,
                textAlign: "center",
                border: "1px solid rgba(255,255,255,0.1)",
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 6 }}>👨‍👩‍👧‍👦</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 13 }}>
                No dependents registered
              </div>
            </div>
          )}

          <p
            style={{
              textAlign: "center",
              marginTop: 4,
              fontSize: 11,
              color: "rgba(255,255,255,0.45)",
            }}
          >
            🔒 Verified · {companyName} HR Portal
          </p>
        </div>
      </PageWrap>
    );
  }

  return null;
}

// ─── SHARED COMPONENTS ───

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

function OTPCard({ children }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: 18,
        width: "100%",
        boxShadow: "0 24px 64px rgba(0,0,0,0.3)",
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
}

function OTPHeader({ themeColor, info, companyLogo, title, subtitle }) {
  const companyName = info?.company?.name || "";
  return (
    <div
      style={{
        background: "#f8faff",
        padding: "24px",
        borderBottom: "1px solid #f1f5f9",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 14,
        }}
      >
        {companyLogo ? (
          <img
            src={companyLogo}
            alt={companyName}
            style={{
              height: 44,
              maxWidth: 80,
              objectFit: "contain",
              borderRadius: 8,
              background: themeColor,
              padding: "4px 8px",
            }}
            onError={(e) => (e.target.style.display = "none")}
          />
        ) : (
          <div
            style={{
              width: 44,
              height: 44,
              background: `linear-gradient(135deg, ${themeColor}, ${themeColor}bb)`,
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            🔐
          </div>
        )}
        <div>
          <div style={{ fontWeight: 800, fontSize: 17, color: "#0f172a" }}>
            {title}
          </div>
          <div style={{ fontSize: 12, color: "#64748b" }}>{subtitle}</div>
        </div>
      </div>
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: 10,
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            background: `${themeColor}15`,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
          }}
        >
          👤
        </div>
        <div>
          <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 13 }}>
            {info?.name}
          </div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>
            {companyName} · {info?.employeeId}
          </div>
        </div>
      </div>
    </div>
  );
}

function OTPBtn({ children, onClick, loading, color }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{
        width: "100%",
        padding: "13px",
        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
        color: "white",
        border: "none",
        borderRadius: 10,
        fontSize: 14,
        fontWeight: 700,
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.8 : 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        boxShadow: `0 4px 14px ${color}40`,
      }}
    >
      {loading && <Spinner size={16} />}
      {children}
    </button>
  );
}

function ErrBox({ children }) {
  return (
    <div
      style={{
        background: "#fef2f2",
        border: "1px solid #fecaca",
        borderRadius: 8,
        padding: "10px 14px",
        color: "#b91c1c",
        fontSize: 13,
        fontWeight: 600,
        marginBottom: 14,
        display: "flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      ⚠️ {children}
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
