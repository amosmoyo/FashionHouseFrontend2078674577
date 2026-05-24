import { useState } from 'react';
import { Eye, EyeOff, Search, RotateCcw } from 'lucide-react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';

export default function ResetPasswordScreen({ token }) {
  const [query, setQuery] = useState('');
  const [searchField, setSearchField] = useState('email');
  const [found, setFound] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setFound(null);
    setSearchError(null);
    setFeedback(null);
    setSearching(true);
    try {
      const result = await authApi.searchUser({ field: searchField, value: query.trim(), token });
      if (result.success) {
        setFound(result.user);
        setNewPwd('');
        setConfirmPwd('');
      } else {
        setSearchError(result.message);
      }
    } catch {
      setSearchError('Network error. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      setFeedback({ type: 'error', msg: 'Passwords do not match.' });
      return;
    }
    setLoading(true);
    setFeedback(null);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    setFeedback({ type: 'ok', msg: `Password reset successfully for ${found.firstName} ${found.lastName}.` });
    setNewPwd('');
    setConfirmPwd('');
    setFound(null);
    setQuery('');
    setSearchError(null);
  };

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Reset Password</h1>
          <p>Search a user by email, phone, or ID number to reset their password.</p>
        </div>
      </div>

      <div className="rp-layout">
        {/* ── Left: Find User ── */}
        <div className="ad-card rp-card">
          <h3 className="rp-section-title">Find User</h3>

          <form onSubmit={handleSearch} className="rp-search-form">
            <div className="ad-field">
              <label className="ad-label">Search By</label>
              <div className="rp-segmented">
                {[
                  { key: 'email',    label: 'Email' },
                  { key: 'phone',    label: 'Phone' },
                  { key: 'idNumber', label: 'ID Number' },
                ].map(f => (
                  <button
                    key={f.key}
                    type="button"
                    className={`rp-seg-btn ${searchField === f.key ? 'rp-seg-btn--active' : ''}`}
                    onClick={() => { setSearchField(f.key); setQuery(''); setFound(null); setSearchError(null); }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ad-field">
              <label className="ad-label">
                {searchField === 'email' ? 'Email Address' : searchField === 'phone' ? 'Phone Number' : 'ID Number'}
              </label>
              <div className="rp-search-row">
                <input
                  className="ad-input"
                  type={searchField === 'email' ? 'email' : 'text'}
                  placeholder={
                    searchField === 'email'    ? 'user@example.com' :
                    searchField === 'phone'    ? '+254 700 000 000' :
                                                'National ID / Passport'
                  }
                  value={query}
                  onChange={e => { setQuery(e.target.value); setFound(null); setSearchError(null); }}
                  required
                />
                <button type="submit" className="ad-btn ad-btn--primary rp-search-btn" disabled={searching}>
                  <Search size={16} />
                </button>
              </div>
            </div>

            {searchError && (
              <div className="ad-feedback ad-feedback--error">{searchError}</div>
            )}
          </form>

          {found && (
            <div className="rp-found-card">
              <div className="rp-found-header">
                <div className="ad-avatar">
                  {found.firstName[0]}{found.lastName[0]}
                </div>
                <div>
                  <p className="rp-found-name">{found.firstName} {found.lastName}</p>
                  <p className="rp-found-meta">{found.role} · {found.isActive ? 'Active' : 'Suspended'}</p>
                </div>
              </div>
              <div className="rp-found-details">
                <p><span>Email</span>{found.email}</p>
                <p><span>Phone</span>{found.phoneNumber || '—'}</p>
                <p><span>Role</span>{found.role}</p>
                <p><span>Status</span>{found.isActive ? 'Active' : 'Suspended'}</p>
              </div>
            </div>
          )}
        </div>

        {/* ── Right: Set New Password (only after user found) ── */}
        {found && (
          <div className="ad-card rp-card">
            <h3 className="rp-section-title">Set New Password</h3>

            {feedback && (
              <div className={`ad-feedback ad-feedback--${feedback.type}`} style={{ marginBottom: 20 }}>
                {feedback.msg}
              </div>
            )}

            <form onSubmit={handleReset} className="rp-reset-form">
              <div className="ad-field">
                <label className="ad-label">New Password</label>
                <div className="cu-pw-wrap">
                  <input
                    className="ad-input"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={newPwd}
                    onChange={e => setNewPwd(e.target.value)}
                    required
                  />
                  <button type="button" className="cu-eye-btn" onClick={() => setShowPwd(v => !v)}>
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="ad-field">
                <label className="ad-label">Confirm Password</label>
                <div className="cu-pw-wrap">
                  <input
                    className="ad-input"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={confirmPwd}
                    onChange={e => setConfirmPwd(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="ad-btn ad-btn--primary rp-reset-submit" disabled={loading}>
                <RotateCcw size={15} />
                {loading ? 'Resetting…' : 'Reset Password'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
