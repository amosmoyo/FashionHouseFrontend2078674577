import { useState, useEffect, useCallback } from 'react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';

/* status integer → tab key mapping */
const TAB_STATUS = { pending: 0, approved: 1, denied: 2 };

const avatarColors = ['#f5e395', '#ffdada', '#d6e3ff', '#d1fae5', '#e8d5ff'];

function initials(name) {
  return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-KE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function ResetRequestsScreen({ token }) {
  const [tab, setTab] = useState('pending');

  /* ── Stats ── */
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  /* ── Table ── */
  const [requests, setRequests] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const pageSize = 10;

  /* Fetch stats once */
  useEffect(() => {
    if (!token) return;
    authApi.getPasswordResetStats({ token })
      .then(r => { if (r.success) setStats(r); })
      .finally(() => setStatsLoading(false));
  }, [token]);

  /* Fetch list whenever tab or page changes */
  const fetchRequests = useCallback(async (p, currentTab) => {
    setLoading(true);
    setError(null);
    try {
      const status = currentTab === 'all' ? undefined : TAB_STATUS[currentTab];
      const result = await authApi.getPasswordResetRequests({ page: p, pageSize, status, token });
      if (result.success) {
        setRequests(result.data);
        setTotalCount(result.totalCount ?? 0);
        setTotalPages(result.totalPages ?? 1);
      } else {
        setError('Failed to load requests.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchRequests(1, tab);
  }, [token, tab]);

  const goToPage = (p) => { setPage(p); fetchRequests(p, tab); };

  const handleTabChange = (key) => { setTab(key); setPage(1); };

  const [actingId, setActingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const approve = async (id) => {
    setActingId(id);
    setActionError(null);
    const result = await authApi.approvePasswordResetRequest({ id, token });
    setActingId(null);
    if (result.success) {
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 1 } : r));
    } else {
      setActionError(result.message);
    }
  };

  const deny = async (id) => {
    setActingId(id);
    setActionError(null);
    const result = await authApi.denyPasswordResetRequest({ id, token });
    setActingId(null);
    if (result.success) {
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 2 } : r));
    } else {
      setActionError(result.message);
    }
  };

  const pendingCount = stats ? stats.pending : 0;

  const summary = [
    { label: 'Pending Requests', val: statsLoading ? '…' : (stats?.pending      ?? '—'), cls: 'rr-summary-card--amber' },
    { label: 'Approved Today',   val: statsLoading ? '…' : (stats?.approvedToday ?? '—'), cls: 'rr-summary-card--green' },
    { label: 'Denied',           val: statsLoading ? '…' : (stats?.denied        ?? '—'), cls: 'rr-summary-card--red'   },
  ];

  const statusBadge = (s) => {
    if (s === 0) return <span className="ad-badge ad-badge--amber">Pending</span>;
    if (s === 1) return <span className="ad-badge ad-badge--green">Approved</span>;
    if (s === 2) return <span className="ad-badge ad-badge--red">Denied</span>;
    return null;
  };

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Password Reset Requests</h1>
          <p>Review and action seller password reset requests. Verify identity before approving.</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="rr-summary-grid">
        {summary.map(s => (
          <div key={s.label} className={`rr-summary-card ${s.cls}`}>
            <p className="rr-summary-label">{s.label}</p>
            <p className="rr-summary-val">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Info box */}
      <div className="ad-info-box">
        <span className="material-symbols-outlined">info</span>
        <p>
          <strong>Before approving:</strong> Call the seller via their registered phone number to confirm identity.
          Once approved, a secure reset link is sent to their verified email address and Seller Center dashboard.
        </p>
      </div>

      {/* Tabs */}
      <div className="ad-tabs">
        {[
          { key: 'pending',  label: 'Pending',  count: pendingCount },
          { key: 'approved', label: 'Approved' },
          { key: 'denied',   label: 'Denied' },
          { key: 'all',      label: 'All' },
        ].map(t => (
          <button
            key={t.key}
            className={`ad-tab ${tab === t.key ? 'ad-tab--active' : ''}`}
            onClick={() => handleTabChange(t.key)}
          >
            {t.label}
            {t.count > 0 && <span className="ad-tab-badge">{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Action error */}
      {actionError && (
        <div className="ad-feedback ad-feedback--error" style={{ marginBottom: 16 }}>
          {actionError}
        </div>
      )}

      {/* Table */}
      <div className="ad-card">
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Seller</th>
                <th>Contact</th>
                <th>Requested At</th>
                <th>IP Address</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} className="mu-table-state">Loading…</td></tr>
              )}
              {!loading && error && (
                <tr><td colSpan={6} className="mu-table-state mu-table-state--error">{error}</td></tr>
              )}
              {!loading && !error && requests.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>
                    No requests in this category.
                  </td>
                </tr>
              )}
              {!loading && !error && requests.map((r, i) => (
                <tr key={r.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="ad-avatar" style={{ background: avatarColors[i % avatarColors.length] }}>
                        {initials(r.sellerName)}
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: 14 }}>{r.sellerName}</p>
                        <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{r.sellerEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p style={{ fontWeight: 700, color: 'var(--ad-primary)', fontSize: 13 }}>{r.sellerPhone || '—'}</p>
                  </td>
                  <td>
                    <p style={{ fontSize: 13 }}>{fmtDate(r.requestedAt)}</p>
                    {r.reviewedAt && (
                      <p style={{ fontSize: 11, color: 'var(--ad-on-muted)', marginTop: 2 }}>
                        Reviewed: {fmtDate(r.reviewedAt)}
                      </p>
                    )}
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ad-on-muted)' }}>
                    {r.requesterIP || '—'}
                  </td>
                  <td>{statusBadge(r.status)}</td>
                  <td style={{ textAlign: 'right' }}>
                    {r.status === 0 ? (
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button
                          className="ad-btn ad-btn--danger"
                          style={{ padding: '6px 14px', fontSize: 10 }}
                          disabled={actingId === r.id}
                          onClick={() => deny(r.id)}
                        >
                          {actingId === r.id ? '…' : 'Deny'}
                        </button>
                        <button
                          className="ad-btn ad-btn--approve"
                          style={{ padding: '6px 14px', fontSize: 10 }}
                          disabled={actingId === r.id}
                          onClick={() => approve(r.id)}
                        >
                          {actingId === r.id ? '…' : 'Approve'}
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>Actioned</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="ad-pagination">
          <span className="ad-pagination-info">Showing {requests.length} of {totalCount} requests</span>
          <div className="ad-pagination-btns">
            <button
              className="ad-pagination-btn"
              disabled={page === 1}
              onClick={() => goToPage(page - 1)}
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={`ad-pagination-btn ${page === i + 1 ? 'ad-pagination-btn--active' : ''}`}
                onClick={() => goToPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              className="ad-pagination-btn"
              disabled={page === totalPages}
              onClick={() => goToPage(page + 1)}
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
