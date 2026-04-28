import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api';
import './SellerLogin.css';

const SellerLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    if (role !== 'Seller') {
      setError('Access denied — this portal is for sellers only.');
      return;
    }
    auth.login(result.token);
    navigate('/dashboard');
  };

  return (
    <main className="sl-screen">
      {/* Left: editorial image */}
      <section className="sl-image-side">
        <div className="sl-image-bg">
          <img
            src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=1400"
            alt="Design studio"
          />
          <div className="sl-image-tint" />
        </div>
        <div className="sl-image-content">
          <Link to="/" className="sl-brand-white">Kuluu Fashion</Link>
          <div className="sl-glass-card">
            <span className="sl-card-eyebrow">Curating Excellence</span>
            <h1 className="sl-card-quote">
              The merchant&apos;s canvas for digital craftsmanship.
            </h1>
            <div className="sl-card-rule" />
          </div>
        </div>
      </section>

      {/* Right: form */}
      <section className="sl-form-side">
        <div className="sl-form-inner">
          <div className="sl-brand-mobile">
            <Link to="/" className="sl-brand-link">Kuluu Fashion</Link>
          </div>

          <header className="sl-header">
            <h2>Seller Center</h2>
            <p>Access your dashboard to manage collections, inventory, and curations.</p>
          </header>

          <form className="sl-form" onSubmit={handleSubmit} noValidate>
            {error && <p className="sl-feedback sl-feedback--error">{error}</p>}

            <div className="sl-field">
              <label htmlFor="sl-email">Email Address</label>
              <input
                id="sl-email"
                type="email"
                placeholder="name@atelier-partner.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="sl-field">
              <div className="sl-field-row">
                <label htmlFor="sl-password">Password</label>
                <a href="#" className="sl-forgot">Forgot?</a>
              </div>
              <div className="sl-password-wrap">
                <input
                  id="sl-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="sl-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <label className="sl-remember">
              <input type="checkbox" />
              <span>Keep me signed in for 30 days</span>
            </label>

            <button className="sl-submit-btn" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Enter Atelier Dashboard'}
            </button>
          </form>

          <footer className="sl-form-footer">
            <p>
              Don&apos;t have merchant credentials? Enrollment is handled via the{' '}
              <strong>Admin Dashboard</strong>. If you believe this is an error, please{' '}
              <a href="#">contact partner support</a>.
            </p>
          </footer>
        </div>

        <div className="sl-copyright">
          <span>© 2024 Kuluu Fashion. All rights reserved.</span>
          <span>V 1.0.0 — PRO</span>
        </div>
      </section>
    </main>
  );
};

export default SellerLogin;
