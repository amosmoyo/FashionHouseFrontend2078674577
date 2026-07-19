import { useState, useEffect, useRef } from 'react';
import { authApi } from '../../services/api';
import './ForcePasswordChange.css';

const checks = pwd => ({
  length:  pwd.length >= 8,
  upper:   /[A-Z]/.test(pwd),
  number:  /[0-9]/.test(pwd),
  special: /[!@#$%^&*()_+\-=\[\]{}]/.test(pwd),
});

const strengthMeta = [
  { color: '#E8E6E0' },
  { color: '#E24B4A', label: 'Too weak',      labelColor: '#A32D2D' },
  { color: '#EF9F27', label: 'Getting there', labelColor: '#854F0B' },
  { color: '#EF9F27', label: 'Almost there',  labelColor: '#854F0B' },
  { color: '#0F6E56', label: 'Strong ✓',      labelColor: '#0F6E56' },
];

const CHECKLIST = [
  { key: 'length',  label: 'At least 8 characters'       },
  { key: 'upper',   label: 'One uppercase letter (A–Z)'  },
  { key: 'number',  label: 'One number (0–9)'             },
  { key: 'special', label: 'One special character (!@#$%^&*)' },
];

export default function ForcePasswordChange({ token, tempPassword, onSuccess }) {
  const [newPwd,      setNewPwd]      = useState('');
  const [confirmPwd,  setConfirmPwd]  = useState('');
  const [showNew,     setShowNew]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [done,        setDone]        = useState(false);
  const [barActive,   setBarActive]   = useState(false);
  const timerRef = useRef(null);

  const c      = checks(newPwd);
  const score  = Object.values(c).filter(Boolean).length;
  const meta   = strengthMeta[score];
  const canSubmit = score === 4 && confirmPwd === newPwd && confirmPwd.length > 0;

  const confirmMatch = confirmPwd.length > 0 && confirmPwd === newPwd;
  const confirmMismatch = confirmPwd.length > 0 && confirmPwd !== newPwd;

  const handleSubmit = async () => {
    if (!canSubmit || loading) return;
    setError('');
    setLoading(true);
    const result = await authApi.forceChangePassword({ token, currentPassword: tempPassword, newPassword: newPwd });
    if (!result.success) {
      setLoading(false);
      setError(result.error);
      return;
    }
    setLoading(false);
    setDone(true);
    timerRef.current = setTimeout(() => setBarActive(true), 50);
    timerRef.current = setTimeout(() => onSuccess(), 2200);
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const segColor = i => i < score ? meta.color : '#E8E6E0';

  if (done) {
    return (
      <div className="fpc-success-wrap">
        <div className="fpc-success-circle">
          <span className="material-symbols-outlined fpc-success-check">check</span>
        </div>
        <h2 className="fpc-success-title">Password set!</h2>
        <p className="fpc-success-sub">Your account is now secure. Taking you to your dashboard…</p>
        <div className="fpc-bar-track">
          <div className={`fpc-bar-fill ${barActive ? 'fpc-bar-fill--active' : ''}`} />
        </div>
      </div>
    );
  }

  return (
    <div className="fpc-right">
      <div className="fpc-inner">
        <p className="fpc-eyebrow">Seller Center</p>

        <div className="fpc-warn-banner">
          <span className="material-symbols-outlined fpc-warn-icon">warning</span>
          <p className="fpc-warn-text">
            You are signed in with a temporary password. For your security, you must update
            your password before accessing the Seller Studio tools.
          </p>
        </div>

        <h1 className="fpc-title">Set your password.</h1>
        <p className="fpc-subtitle">
          Choose a strong password that is easy for you to remember but difficult for others to guess.
        </p>

        <div className="fpc-form">
          {error && <p className="fpc-api-error">{error}</p>}
          {/* Temporary password — read-only */}
          <div className="fpc-field">
            <label className="fpc-label">Temporary Password</label>
            <div className="fpc-pw-wrap">
              <input
                className="fpc-input fpc-input--readonly"
                type="password"
                readOnly
                value="••••••••••••"
              />
              <span className="material-symbols-outlined fpc-lock-icon">lock</span>
            </div>
          </div>

          {/* New password */}
          <div className="fpc-field">
            <label className="fpc-label">New Password</label>
            <div className="fpc-pw-wrap">
              <input
                className="fpc-input"
                type={showNew ? 'text' : 'password'}
                placeholder="Enter new password"
                value={newPwd}
                onChange={e => setNewPwd(e.target.value)}
              />
              <button type="button" className="fpc-eye-btn" onClick={() => setShowNew(v => !v)}>
                <span className="material-symbols-outlined" style={{fontSize:'20px'}}>
                  {showNew ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>

            {/* Strength meter */}
            <div className="fpc-strength-row">
              <div className="fpc-segments">
                {[0,1,2,3].map(i => (
                  <div key={i} className="fpc-seg" style={{backgroundColor: segColor(i)}} />
                ))}
              </div>
              {score > 0 && (
                <span className="fpc-strength-label" style={{color: meta.labelColor}}>
                  {meta.label}
                </span>
              )}
            </div>
          </div>

          {/* Confirm password */}
          <div className="fpc-field">
            <label className="fpc-label">Confirm New Password</label>
            <div className="fpc-pw-wrap">
              <input
                className="fpc-input"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Repeat your new password"
                value={confirmPwd}
                onChange={e => setConfirmPwd(e.target.value)}
              />
              <button type="button" className="fpc-eye-btn" onClick={() => setShowConfirm(v => !v)}>
                <span className="material-symbols-outlined" style={{fontSize:'20px'}}>
                  {showConfirm ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {confirmMismatch && (
              <p className="fpc-match fpc-match--no">✗ Passwords do not match</p>
            )}
            {confirmMatch && (
              <p className="fpc-match fpc-match--yes">Passwords match ✓</p>
            )}
          </div>

          {/* Checklist */}
          <div className="fpc-checklist">
            {CHECKLIST.map(({ key, label }) => (
              <div key={key} className={`fpc-check-item ${c[key] ? 'fpc-check-item--done' : ''}`}>
                <div className="fpc-check-circle">
                  {c[key] && <span className="fpc-check-tick">✓</span>}
                </div>
                <span className="fpc-check-label">{label}</span>
              </div>
            ))}
          </div>

          {/* Submit */}
          <button
            className={`fpc-btn ${canSubmit ? 'fpc-btn--active' : 'fpc-btn--disabled'}`}
            disabled={!canSubmit || loading}
            onClick={handleSubmit}
            type="button"
          >
            {loading ? (
              <span className="fpc-btn-loading">
                <span className="fpc-spinner" />
                Setting password…
              </span>
            ) : 'Set Password and Continue'}
          </button>
        </div>

        <footer className="fpc-footer">
          <a href="#" className="fpc-footer-link">Need assistance with your account?</a>
        </footer>
      </div>
    </div>
  );
}
