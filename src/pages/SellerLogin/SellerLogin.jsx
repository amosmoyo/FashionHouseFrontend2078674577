import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, decodeJwtRole } from '../../context/AuthContext';
import { authApi } from '../../services/api';
import ForcePasswordChange from '../ForcePasswordChange/ForcePasswordChange';
import './SellerLogin.css';

const SellerLogin = () => {
  const [screen,       setScreen]      = useState('login'); // 'login' | 'forceChange'
  const [email,        setEmail]       = useState('');
  const [password,     setPassword]    = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading,      setLoading]     = useState(false);
  const [error,        setError]       = useState('');
  const [pendingAuth,  setPendingAuth]  = useState(null); // holds token data until password is set

  const auth     = useAuth();
  const navigate = useNavigate();

  // Clear any stale session when landing on login page
  useEffect(() => { auth.clearAuth(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await authApi.login({ email, password });
    setLoading(false);
    if (!result.success) { setError(result.error); return; }
    const role = decodeJwtRole(result.token);
    if (role?.toLowerCase() !== 'seller' && role?.toLowerCase() !== 'owner') {
      setError('Access denied — this portal is for sellers only.');
      return;
    }
    if (result.isFirstLogin) {
      auth.clearAuth();
      setPendingAuth({ token: result.token, refreshToken: result.refreshToken, expiration: result.expiration, tempPassword: password });
      setScreen('forceChange');
      return;
    }
    auth.login(result.token, null, { refreshToken: result.refreshToken, expiration: result.expiration });
    navigate('/dashboard');
  };

  return (
    <main className="sl-screen">
      {/* Left panel — never changes */}
      <section className="sl-left">
        <div className="sl-left-top">
          <div className="sl-illustration-wrap">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuASFyW8Qhp_g8iavoIGfUxwxI9fxLp_n57FYSyjmEFQFctorZoDnPLs1YkbBK22gHcwVIT7eQsSsOVid2T6GSsbe9gs74acUfG6iTaJY0h8qhVFwAoven084uHRCx5BrZ781-lGG6zFYrZ6QLAVVrdUM7EALpKedoAjH4wakhnlKGUGDV9nLDUyPse_3EIkwr2tEEngck408ySXnxbx2n06hXKT4J73x1DHwJt1lJgT4HIYtQXM75--yDqZqzhARHVG-AnfmjIyms3r"
              alt="Kuluu Seller Dashboard"
            />
          </div>
        </div>

        <div className="sl-left-tagline">
          <div className="sl-tagline-card">
            <p className="sl-tagline-eyebrow">Built for Sellers</p>
            <h1 className="sl-tagline-headline">Your business, your numbers, your growth.</h1>
            <p className="sl-tagline-sub">Inventory · Orders · Payments · Books</p>
          </div>
        </div>

        <div className="sl-left-footer">
          <p className="sl-left-copy">© 2026 Kuluu. All rights reserved.</p>
        </div>

        <div className="sl-ambient sl-ambient-top" />
        <div className="sl-ambient sl-ambient-bottom" />
      </section>

      {/* Right panel — swaps based on screen */}
      {screen === 'forceChange' ? (
        <ForcePasswordChange
          token={pendingAuth.token}
          tempPassword={pendingAuth.tempPassword}
          onSuccess={() => {
            auth.login(pendingAuth.token, null, { refreshToken: pendingAuth.refreshToken, expiration: pendingAuth.expiration });
            navigate('/dashboard');
          }}
        />
      ) : (
        <section className="sl-right">
          <div className="sl-form-inner">
            <div className="sl-header">
              <p className="sl-header-eyebrow">Seller Center</p>
              <h2 className="sl-header-title">Welcome back.</h2>
              <p className="sl-header-sub">Sign in to manage your store, track inventory, and record your sales</p>
            </div>

            <form className="sl-form" onSubmit={handleSubmit} noValidate>
              {error && <p className="sl-error">{error}</p>}

              <div className="sl-field">
                <label className="sl-label" htmlFor="sl-email">Email Address</label>
                <input
                  id="sl-email"
                  type="email"
                  className="sl-input"
                  placeholder="name@kuluu-partner.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="sl-field">
                <div className="sl-field-row">
                  <label className="sl-label" htmlFor="sl-password">Password</label>
                  <a href="#" className="sl-forgot">Forgot?</a>
                </div>
                <div className="sl-pw-wrap">
                  <input
                    id="sl-password"
                    type={showPassword ? 'text' : 'password'}
                    className="sl-input"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="sl-eye-btn"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label="Toggle password"
                  >
                    <span className="material-symbols-outlined" style={{fontSize:'20px'}}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button className="sl-submit-btn" type="submit" disabled={loading}>
                {loading ? 'Signing in…' : 'Enter Kuluu Dashboard'}
              </button>
            </form>

            <footer className="sl-footer">
              <p>
                Don&apos;t have merchant credentials? Enrollment is handled via the Kuluu Admin.{' '}
                If you believe this is an error, please <a href="#">contact partner support</a>.
              </p>
            </footer>
          </div>
        </section>
      )}
    </main>
  );
};

export default SellerLogin;
