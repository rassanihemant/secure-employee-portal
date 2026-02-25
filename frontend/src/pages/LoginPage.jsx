import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .lp * { box-sizing: border-box; font-family: 'Inter', sans-serif; }

  .lp {
    min-height: 100vh;
    background: #f5f6fa;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  .lp-card {
    background: #fff;
    border-radius: 16px;
    padding: 44px 40px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 2px 8px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.05);
    animation: lp-up .3s ease-out;
  }
  @keyframes lp-up {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Header */
  .lp-logo {
    width: 44px; height: 44px; border-radius: 12px;
    background: #1d4ed8;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 20px;
  }
  .lp-title {
    font-size: 22px; font-weight: 700; color: #111827; margin-bottom: 4px;
  }
  .lp-sub {
    font-size: 13.5px; color: #6b7280; margin-bottom: 28px;
  }

  /* Error banner */
  .lp-error {
    display: flex; align-items: flex-start; gap: 9px;
    background: #fef2f2; border: 1px solid #fecaca;
    border-radius: 8px; padding: 10px 13px;
    margin-bottom: 20px;
    animation: lp-up .25s ease-out;
  }
  .lp-error-txt { font-size: 13px; color: #b91c1c; font-weight: 500; line-height: 1.4; }

  /* Fields */
  .lp-field { margin-bottom: 16px; }
  .lp-label {
    display: block; font-size: 13px; font-weight: 600;
    color: #374151; margin-bottom: 6px;
  }
  .lp-input-wrap { position: relative; }
  .lp-input-icon {
    position: absolute; left: 12px; top: 50%;
    transform: translateY(-50%); color: #9ca3af;
    display: flex; align-items: center; pointer-events: none;
  }
  .lp-input {
    width: 100%; padding: 10px 12px 10px 38px;
    border: 1.5px solid #e5e7eb; border-radius: 8px;
    font-size: 14px; color: #111827; background: #fff;
    outline: none; transition: border-color .15s, box-shadow .15s;
  }
  .lp-input::placeholder { color: #9ca3af; }
  .lp-input:focus {
    border-color: #1d4ed8;
    box-shadow: 0 0 0 3px rgba(29,78,216,.1);
  }
  .lp-input.lp-input-err {
    border-color: #f87171;
    box-shadow: 0 0 0 3px rgba(248,113,113,.1);
    animation: lp-shake .35s ease;
  }
  @keyframes lp-shake {
    0%,100% { transform: translateX(0); }
    20%,60% { transform: translateX(-4px); }
    40%,80% { transform: translateX(4px); }
  }
  .lp-eye {
    position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer; padding: 4px;
    color: #9ca3af; display: flex; align-items: center;
    transition: color .15s;
  }
  .lp-eye:hover { color: #374151; }

  /* Button */
  .lp-btn {
    width: 100%; padding: 11px;
    background: #1d4ed8; color: #fff;
    border: none; border-radius: 8px;
    font-size: 14px; font-weight: 600;
    cursor: pointer; margin-top: 8px;
    display: flex; align-items: center; justify-content: center; gap: 7px;
    transition: background .15s, box-shadow .15s;
  }
  .lp-btn:hover:not(:disabled) {
    background: #1e40af;
    box-shadow: 0 2px 10px rgba(29,78,216,.25);
  }
  .lp-btn:disabled { opacity: .65; cursor: not-allowed; }

  .lp-spin {
    width: 16px; height: 16px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,.3);
    border-top-color: #fff;
    animation: lp-rotate .7s linear infinite; flex-shrink: 0;
  }
  @keyframes lp-rotate { to { transform: rotate(360deg); } }

  /* Footer */
  .lp-footer {
    margin-top: 20px; text-align: center;
    font-size: 12px; color: #9ca3af;
  }
`;

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [shake, setShake] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (errorMsg) setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const data = await login(form.username, form.password);
      toast.success(`Welcome back, ${data.user.username}!`);
      navigate(data.user.role === "admin" ? "/dashboard" : "/profile");
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        "Incorrect username or password. Please try again.";
      setErrorMsg(msg);
      setShake(true);
      setTimeout(() => setShake(false), 400);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="lp">
        <div className="lp-card">
          {/* Header */}
          <div className="lp-logo">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div className="lp-title">Employee Portal</div>
          <div className="lp-sub">Sign in to your HR account</div>

          {/* Inline error */}
          {errorMsg && (
            <div className="lp-error">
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
              <span className="lp-error-txt">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Username */}
            <div className="lp-field">
              <label className="lp-label">Username</label>
              <div className="lp-input-wrap">
                <span className="lp-input-icon">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  type="text"
                  className={`lp-input${shake ? " lp-input-err" : ""}`}
                  value={form.username}
                  onChange={handleChange("username")}
                  placeholder="Enter your username"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="lp-field">
              <label className="lp-label">Password</label>
              <div className="lp-input-wrap">
                <span className="lp-input-icon">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPass ? "text" : "password"}
                  className={`lp-input${shake ? " lp-input-err" : ""}`}
                  value={form.password}
                  onChange={handleChange("password")}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="lp-eye"
                  onClick={() => setShowPass(!showPass)}
                  tabIndex={-1}
                >
                  {showPass ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className="lp-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="lp-spin" /> Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <p className="lp-footer">
            🔒 Contact HR if you need access credentials
          </p>
        </div>
      </div>
    </>
  );
}
