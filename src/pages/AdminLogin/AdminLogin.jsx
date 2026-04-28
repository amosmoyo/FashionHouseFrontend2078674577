import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api';
import './AdminLogin.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await authApi.login({ email, password });
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    const role = (() => {
      try {
        const payload = JSON.parse(atob(result.token.split('.')[1]));
        return payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;
      } catch { return null; }
    })();
    if (role !== 'Admin') {
      setError('Access denied — this portal is for administrators only.');
      return;
    }
    auth.login(result.token);
    navigate('/dashboard');
  };

  return (
    <div className="al-page">
      {/* Subtle grid background */}
      <div className="al-grid-bg" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="al-grid-col" />
        ))}
      </div>

      <main className="al-main">
        {/* Header */}
        <div className="al-heading">
          <Link to="/" className="al-brand">Kuluu Fashion</Link>
          <div className="al-portal-badge">
            <span className="al-badge-rule" />
            <span className="al-badge-label">Admin Portal</span>
            <span className="al-badge-rule" />
          </div>
        </div>

        {/* Card */}
        <div className="al-card">
          <div className="al-card-accent" />
          <form className="al-form" onSubmit={handleSubmit} noValidate>
            {error && <p className="al-feedback">{error}</p>}

            <div className="al-field">
              <label htmlFor="al-email">Email Address</label>
              <div className="al-input-wrap">
                <input
                  id="al-email"
                  type="email"
                  placeholder="Enter administrator email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
                <div className="al-underline" />
              </div>
            </div>

            <div className="al-field">
              <div className="al-field-row">
                <label htmlFor="al-password">Password</label>
                <a href="#" className="al-reset">Reset</a>
              </div>
              <div className="al-input-wrap">
                <input
                  id="al-password"
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <div className="al-underline" />
              </div>
            </div>

            <div className="al-submit-wrap">
              <button className="al-submit-btn" type="submit" disabled={loading}>
                {loading ? 'Authorizing...' : 'Authorize Access'}
              </button>
            </div>

            <div className="al-security">
              <span className="al-security-icon">🔒</span>
              <span className="al-security-label">256-bit Encrypted Session</span>
            </div>
          </form>
        </div>

        {/* Footer notice */}
        <footer className="al-footer">
          <p>
            Access is restricted to authorized personnel only. All login attempts are logged
            and monitored via internal protocols.
          </p>
          <div className="al-dots">
            <span /><span /><span />
          </div>
        </footer>
      </main>

      {/* Page footer */}
      <div className="al-page-footer">
        <span>© 2024 Kuluu Fashion. All rights reserved.</span>
        <div className="al-footer-links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Support</a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
