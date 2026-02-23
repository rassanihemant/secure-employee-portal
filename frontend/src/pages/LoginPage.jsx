import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const login = useAuthStore(s => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.username, form.password);
      toast.success(`Welcome back, ${data.user.username}!`);
      navigate(data.user.role === 'admin' ? '/dashboard' : '/profile');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Background decoration */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />
      
      <div style={styles.card} className="fade-in">
        {/* Logo area */}
        <div style={styles.logoArea}>
          <div style={styles.icon}>
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
              <path fill="white" d="M12 2C9.238 2 7 4.238 7 7s2.238 5 5 5 5-2.238 5-5-2.238-5-5-5zm0 12c-5.33 0-8 2.67-8 4v2h16v-2c0-1.33-2.67-4-8-4z"/>
            </svg>
          </div>
          <h1 style={styles.title}>Employee Portal</h1>
          <p style={styles.subtitle}>Secure HR Management System</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Username</label>
            <div style={styles.inputWrap}>
              <span style={styles.inputIcon}>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                  <path fill="#94a3b8" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </span>
              <input
                type="text"
                value={form.username}
                onChange={e => setForm({...form, username: e.target.value})}
                placeholder="Enter your username"
                required
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrap}>
              <span style={styles.inputIcon}>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                  <path fill="#94a3b8" d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
              </span>
              <input
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                placeholder="Enter your password"
                required
                style={styles.input}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={{...styles.btn, opacity: loading ? 0.7 : 1}}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                Signing in...
              </span>
            ) : 'Sign In'}
          </button>
        </form>

        <p style={styles.footer}>
          🔒 Secure access — Contact HR if you need credentials
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%)',
    padding: 20,
    position: 'relative',
    overflow: 'hidden'
  },
  blob1: {
    position: 'absolute', top: '-10%', right: '-5%',
    width: 500, height: 500,
    background: 'radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%)',
    borderRadius: '50%', pointerEvents: 'none'
  },
  blob2: {
    position: 'absolute', bottom: '-10%', left: '-5%',
    width: 400, height: 400,
    background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)',
    borderRadius: '50%', pointerEvents: 'none'
  },
  card: {
    background: 'rgba(255,255,255,0.97)',
    borderRadius: 24,
    padding: '48px 40px',
    width: '100%',
    maxWidth: 420,
    boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
    position: 'relative',
    zIndex: 1,
    backdropFilter: 'blur(10px)'
  },
  logoArea: {
    textAlign: 'center',
    marginBottom: 36
  },
  icon: {
    width: 60, height: 60,
    background: 'linear-gradient(135deg, #1a56db, #3b82f6)',
    borderRadius: 18,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 16px',
    boxShadow: '0 8px 24px rgba(26,86,219,0.35)'
  },
  title: {
    fontSize: 26, fontWeight: 800, color: '#0f172a', marginBottom: 6
  },
  subtitle: {
    fontSize: 14, color: '#64748b', fontWeight: 400
  },
  form: {
    display: 'flex', flexDirection: 'column', gap: 20
  },
  field: {
    display: 'flex', flexDirection: 'column', gap: 8
  },
  label: {
    fontSize: 13, fontWeight: 600, color: '#374151'
  },
  inputWrap: {
    position: 'relative', display: 'flex', alignItems: 'center'
  },
  inputIcon: {
    position: 'absolute', left: 14, display: 'flex', alignItems: 'center'
  },
  input: {
    width: '100%',
    padding: '13px 44px',
    border: '2px solid #e2e8f0',
    borderRadius: 10,
    fontSize: 14,
    color: '#0f172a',
    background: '#f8faff',
    outline: 'none',
    transition: 'all 0.2s',
    fontWeight: 500
  },
  eyeBtn: {
    position: 'absolute', right: 12,
    background: 'none', border: 'none',
    cursor: 'pointer', fontSize: 16, padding: 4
  },
  btn: {
    padding: '14px',
    background: 'linear-gradient(135deg, #1a56db, #3b82f6)',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginTop: 4,
    boxShadow: '0 4px 16px rgba(26,86,219,0.35)'
  },
  footer: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 12,
    color: '#94a3b8'
  }
};
