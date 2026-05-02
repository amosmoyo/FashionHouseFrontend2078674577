import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api';
import './Login.css';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!isLogin) {
      const result = await authApi.register({ email, password, firstName, lastName });
      setLoading(false);
      if (!result.success) {
        setError(result.errors.join(' '));
      } else {
        setSuccess('Account created. Please sign in.');
        setIsLogin(true);
        setPassword('');
      }
    } else {
      const result = await authApi.login({ email, password });
      setLoading(false);
      if (!result.success) {
        setError(result.error);
      } else {
        auth.login(result.token, firstName, { refreshToken: result.refreshToken, expiration: result.expiration });
        navigate('/');
      }
    }
  };

  return (
    <main className="auth-screen">
      {/* Left: editorial image */}
      <div className="auth-image-side">
        <img
          src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=1400"
          alt="Fashion editorial"
        />
        <div className="auth-image-overlay" />
        <blockquote className="auth-image-quote">
          {isLogin
            ? '"The art of modern curation."'
            : '"Craftsmanship is the heartbeat of every silhouette we conceive."'}
        </blockquote>
      </div>

      {/* Right: form */}
      <div className="auth-form-side">
        <div className="auth-form-inner">
          <Link to="/" className="auth-brand">Kuluu Fashion</Link>

          {isLogin ? (
            <>
              <header className="auth-header">
                <h1>Sign In</h1>
                <p>Welcome back to your personal curation.</p>
              </header>

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {error && <p className="auth-feedback auth-feedback--error">{error}</p>}
                {success && <p className="auth-feedback auth-feedback--success">{success}</p>}

                <div className="auth-field">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="curator@kuluu.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-field">
                  <div className="auth-field-row">
                    <label htmlFor="password">Password</label>
                    <a href="#" className="auth-forgot">Forgot?</a>
                  </div>
                  <input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button className="auth-submit-btn" type="submit" disabled={loading}>
                  {loading ? 'Signing in...' : 'Access Account'}
                </button>
              </form>

              <footer className="auth-form-footer">
                <p>
                  Don&apos;t have an account?{' '}
                  <button className="auth-switch-btn" onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}>
                    Create One
                  </button>
                </p>
              </footer>
            </>
          ) : (
            <>
              <header className="auth-header">
                <span className="auth-eyebrow">Registration</span>
                <h1>Join the Atelier</h1>
                <p>Experience a curated world of high fashion and exclusive archival access.</p>
              </header>

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {error && <p className="auth-feedback auth-feedback--error">{error}</p>}

                <div className="auth-name-grid">
                  <div className="auth-field">
                    <label htmlFor="firstName">First Name</label>
                    <input
                      id="firstName"
                      type="text"
                      placeholder="Julian"
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="lastName">Last Name</label>
                    <input
                      id="lastName"
                      type="text"
                      placeholder="Noir"
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="reg-email">Email Address</label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="j.noir@kuluu.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="reg-password">Password</label>
                  <input
                    id="reg-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button className="auth-submit-btn" type="submit" disabled={loading}>
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>

              <footer className="auth-form-footer">
                <p>
                  Already have an account?{' '}
                  <button className="auth-switch-btn" onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}>
                    Sign In
                  </button>
                </p>
              </footer>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default Login;
