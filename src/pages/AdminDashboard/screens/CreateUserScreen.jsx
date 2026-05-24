import { useState } from 'react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';

const ROLES = [
  { value: 'seller', label: 'Seller',   icon: 'storefront' },
  { value: 'customer', label: 'Customer', icon: 'person' },
  { value: 'admin',  label: 'Admin',    icon: 'admin_panel_settings' },
];

export default function CreateUserScreen({ token }) {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    phone: '', idNumber: '', role: 'seller',
    password: '', confirm: '',
  });
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [feedback, setFeedback] = useState(null);

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));
  const setRole = v => setForm(p => ({ ...p, role: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (form.password !== form.confirm) { setFeedback({ type: 'error', msg: 'Passwords do not match.' }); return; }
    if (form.password.length < 8) { setFeedback({ type: 'error', msg: 'Password must be at least 8 characters.' }); return; }
    setLoading(true);
    const result = await authApi.adminRegister({
      email: form.email,
      password: form.password,
      firstName: form.firstName,
      lastName: form.lastName,
      phoneNumber: form.phone,
      idNumber: form.idNumber,
      role: form.role,
      token,
    });
    setLoading(false);
    if (!result.success) { setFeedback({ type: 'error', msg: result.error || 'Failed to create user.' }); return; }
    setFeedback({ type: 'ok', msg: `User created successfully. A temporary password has been sent to ${form.email}.` });
    setForm({ firstName: '', lastName: '', email: '', phone: '', idNumber: '', role: 'seller', password: '', confirm: '' });
  };

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Create User</h1>
          <p>Register a new seller or customer into the Kuluu platform.</p>
        </div>
      </div>

      <div className="ad-card cu-form-card">
        <form onSubmit={handleSubmit}>
          <div className="cu-form-grid">

            {feedback && (
              <div className={`ad-feedback ad-feedback--${feedback.type === 'ok' ? 'ok' : 'error'} ad-field--full`}>
                {feedback.msg}
              </div>
            )}

            {/* Role selector */}
            <div className="ad-field ad-field--full">
              <label className="ad-label">User Role</label>
              <div className="cu-role-group">
                {ROLES.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    className={`cu-role-chip ${form.role === r.value ? 'cu-role-chip--active' : ''}`}
                    onClick={() => setRole(r.value)}
                  >
                    <span className="material-symbols-outlined">{r.icon}</span>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ad-field">
              <label className="ad-label">First Name</label>
              <input className="ad-input" value={form.firstName} onChange={set('firstName')} placeholder="Jane" required />
            </div>

            <div className="ad-field">
              <label className="ad-label">Last Name</label>
              <input className="ad-input" value={form.lastName} onChange={set('lastName')} placeholder="Muthoni" required />
            </div>

            <div className="ad-field ad-field--full">
              <label className="ad-label">Email Address</label>
              <input className="ad-input" type="email" value={form.email} onChange={set('email')} placeholder="jane@example.com" required />
            </div>

            <div className="ad-field">
              <label className="ad-label">Phone Number</label>
              <input className="ad-input" type="tel" value={form.phone} onChange={set('phone')} placeholder="0712 345 678" />
            </div>

            <div className="ad-field">
              <label className="ad-label">ID / Passport Number</label>
              <input className="ad-input" value={form.idNumber} onChange={set('idNumber')} placeholder="12345678" />
            </div>

            <div className="ad-field">
              <label className="ad-label">Temporary Password</label>
              <div className="cu-pw-wrap">
                <input
                  className="ad-input"
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Min. 8 characters"
                  required
                />
                <button type="button" className="cu-eye-btn" onClick={() => setShowPwd(v => !v)}>
                  <span className="material-symbols-outlined">{showPwd ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            <div className="ad-field">
              <label className="ad-label">Confirm Password</label>
              <div className="cu-pw-wrap">
                <input
                  className="ad-input"
                  type={showPwd ? 'text' : 'password'}
                  value={form.confirm}
                  onChange={set('confirm')}
                  placeholder="Repeat password"
                  required
                />
              </div>
            </div>
          </div>

          <div className="cu-form-foot">
            <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>
              The user will be required to change this password on first login.
            </p>
            <button type="submit" className="ad-btn ad-btn--primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="material-symbols-outlined" style={{ animation: 'ad-spin 0.8s linear infinite', fontSize: 16 }}>progress_activity</span>
                  Creating…
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">person_add</span>
                  Create User
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Info note */}
      <div className="ad-info-box" style={{ marginTop: 24 }}>
        <span className="material-symbols-outlined">info</span>
        <p>
          <strong>Seller accounts</strong> receive a temporary password via email and must set a new password before accessing Kuluu Seller Center.
          Customer accounts are activated immediately upon creation.
        </p>
      </div>

      <style>{`@keyframes ad-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
