import { useState, useEffect } from 'react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';



const SEVERITY_STYLE = {
  info:    { bg: '#f5e395', color: '#685c1c', icon: 'info'         },
  warning: { bg: '#fef3c7', color: '#92400e', icon: 'warning'      },
  danger:  { bg: '#fee2e2', color: '#991b1b', icon: 'gpp_bad'      },
  success: { bg: '#d1fae5', color: '#065f46', icon: 'check_circle' },
};

function initials(name) {
  return (name || '').split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function UserLogsScreen({ token }) {
  const [tab, setTab] = useState('sellers');
  const [onlineCount, setOnlineCount] = useState({ sellers: 0, customers: 0 });
  const [sellerSessions, setSellerSessions] = useState([]);
  const [sellersLoading, setSellersLoading] = useState(true);
  const [customerSessions, setCustomerSessions] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [securityLogs, setSecurityLogs] = useState([]);
  const [securityLoading, setSecurityLoading] = useState(true);
  const [allLogs, setAllLogs] = useState([]);
  const [allLoading, setAllLoading] = useState(true);
  const [allPage, setAllPage] = useState(1);
  const [allTotal, setAllTotal] = useState(0);
  const allPageSize = 50;

  useEffect(() => {
    if (!token) return;
    authApi.getOnlineCount({ token }).then(r => {
      if (r.success) setOnlineCount({ sellers: r.sellers, customers: r.customers });
    });
  }, [token]);

  useEffect(() => {
    if (!token) return;
    setSellersLoading(true);
    authApi.getSellerSessions({ token })
      .then(r => { if (r.success) setSellerSessions(r.data); })
      .finally(() => setSellersLoading(false));
    setCustomersLoading(true);
    authApi.getCustomerSessions({ token })
      .then(r => { if (r.success) setCustomerSessions(r.data); })
      .finally(() => setCustomersLoading(false));
    setSecurityLoading(true);
    authApi.getSecurityLogs({ token })
      .then(r => { if (r.success) setSecurityLogs(r.data); })
      .finally(() => setSecurityLoading(false));
  }, [token]);

  const fetchAllLogs = (p) => {
    setAllLoading(true);
    authApi.getAllLogs({ page: p, pageSize: allPageSize, token })
      .then(r => { if (r.success) { setAllLogs(r.data); setAllTotal(r.total); } })
      .finally(() => setAllLoading(false));
  };

  useEffect(() => {
    if (!token) return;
    fetchAllLogs(1);
  }, [token]);

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>User Logs</h1>
          <p>Active sessions, login activity, and security events across the platform.</p>
        </div>
        <button className="ad-btn ad-btn--outline">
          <span className="material-symbols-outlined">download</span>
          Export Logs
        </button>
      </div>

      {/* Online count pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#d1fae5', color: '#065f46', borderRadius: 99, padding: '6px 14px', fontSize: 12, fontWeight: 700 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
          {onlineCount.sellers} seller{onlineCount.sellers !== 1 ? 's' : ''} online now
        </div>
        <div style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>Last refreshed: just now</div>
      </div>

      {/* Tabs */}
      <div className="ad-tabs">
        {[
          { key: 'sellers',   label: 'Seller Sessions' },
          { key: 'customers', label: 'Customer Sessions' },
          { key: 'security',  label: 'Security Log' },
          { key: 'all',       label: 'All' },
        ].map(t => (
          <button key={t.key} className={`ad-tab ${tab === t.key ? 'ad-tab--active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Seller Sessions */}
      {tab === 'sellers' && (
        <div className="ad-card ul-session-table">
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>IP Address</th>
                  <th>Location</th>
                  <th>Device</th>
                  <th>Last Seen</th>
                </tr>
              </thead>
              <tbody>
                {sellersLoading && (
                  <tr><td colSpan={5} className="mu-table-state">Loading…</td></tr>
                )}
                {!sellersLoading && sellerSessions.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>No active seller sessions.</td></tr>
                )}
                {!sellersLoading && sellerSessions.map((s) => {
                  const online = s.sessionStatus === 'online';
                  return (
                    <tr key={s.userId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="ad-avatar">{initials(s.userName)}</div>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: 14 }}>{s.userName}</p>
                            {s.storeName && <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.storeName}</p>}
                          </div>
                        </div>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.ipAddress}</td>
                      <td style={{ fontSize: 13 }}>{s.location || '—'}</td>
                      <td style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.device}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={`ul-online-dot ${online ? 'ul-online-dot--on' : 'ul-online-dot--off'}`} />
                          <span style={{ fontSize: 13, fontWeight: online ? 600 : 400, color: online ? '#065f46' : 'var(--ad-on-muted)' }}>
                            {online ? 'Online now' : s.timeAgo}
                          </span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Sessions */}
      {tab === 'customers' && (
        <div className="ad-card">
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>IP Address</th>
                  <th>Location</th>
                  <th>Device</th>
                  <th>Last Seen</th>
                </tr>
              </thead>
              <tbody>
                {customersLoading && (
                  <tr><td colSpan={5} className="mu-table-state">Loading…</td></tr>
                )}
                {!customersLoading && customerSessions.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>No active customer sessions.</td></tr>
                )}
                {!customersLoading && customerSessions.map((s) => {
                  const online = s.sessionStatus === 'online';
                  return (
                    <tr key={s.userId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="ad-avatar">{initials(s.userName)}</div>
                          <p style={{ fontWeight: 600, fontSize: 14 }}>{s.userName}</p>
                        </div>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.ipAddress}</td>
                      <td style={{ fontSize: 13 }}>{s.location || '—'}</td>
                      <td style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.device}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={`ul-online-dot ${online ? 'ul-online-dot--on' : 'ul-online-dot--off'}`} />
                          <span style={{ fontSize: 13, fontWeight: online ? 600 : 400, color: online ? '#065f46' : 'var(--ad-on-muted)' }}>
                            {online ? 'Online now' : s.timeAgo}
                          </span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Security Log */}
      {tab === 'security' && (
        <div className="ad-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--ad-outline-var)' }}>
            <p className="ad-stat-label" style={{ margin: 0 }}>Password Reset Activity &amp; Security Events</p>
          </div>
          {securityLoading && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--ad-on-muted)' }}>Loading…</div>
          )}
          {!securityLoading && securityLogs.length === 0 && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>No security events recorded.</div>
          )}
          {!securityLoading && securityLogs.map((e, i) => {
            const style = SEVERITY_STYLE[e.severity] || SEVERITY_STYLE.info;
            return (
              <div key={i} className="ul-security-row">
                <div className="ul-sec-icon" style={{ background: style.bg }}>
                  <span className="material-symbols-outlined" style={{ color: style.color }}>{style.icon}</span>
                </div>
                <div className="ul-sec-body">
                  <p className="ul-sec-title">{e.title}</p>
                  <p className="ul-sec-detail">{e.description}</p>
                </div>
                <span className="ul-sec-time">{e.timeAgo || e.time}</span>
              </div>
            );
          })}
        </div>
      )}
      {/* All Logs */}
      {tab === 'all' && (
        <div className="ad-card">
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Event</th>
                  <th>IP Address</th>
                  <th>Location</th>
                  <th>Time</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {allLoading && (
                  <tr><td colSpan={6} className="mu-table-state">Loading…</td></tr>
                )}
                {!allLoading && allLogs.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>No log entries found.</td></tr>
                )}
                {!allLoading && allLogs.map((e, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="ad-avatar">{initials(e.userName)}</div>
                        <p style={{ fontWeight: 600, fontSize: 14 }}>{e.userName}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`ad-badge ${e.isUnusual ? 'ad-badge--amber' : 'ad-badge--green'}`}>
                        {e.eventType}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ad-on-muted)' }}>{e.ipAddress}</td>
                    <td style={{ fontSize: 13 }}>{e.location || '—'}</td>
                    <td style={{ fontSize: 13, color: 'var(--ad-on-muted)' }}>{e.timeAgo}</td>
                    <td style={{ fontSize: 12, color: 'var(--ad-on-muted)', fontStyle: e.notes ? 'normal' : 'italic' }}>
                      {e.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {allTotal > allPageSize && (
            <div className="ad-pagination">
              <span className="ad-pagination-info">Showing {allLogs.length} of {allTotal} entries</span>
              <div className="ad-pagination-btns">
                <button
                  className="ad-pagination-btn"
                  disabled={allPage === 1}
                  onClick={() => { const p = allPage - 1; setAllPage(p); fetchAllLogs(p); }}
                >
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                {Array.from({ length: Math.ceil(allTotal / allPageSize) }, (_, i) => (
                  <button
                    key={i + 1}
                    className={`ad-pagination-btn ${allPage === i + 1 ? 'ad-pagination-btn--active' : ''}`}
                    onClick={() => { setAllPage(i + 1); fetchAllLogs(i + 1); }}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  className="ad-pagination-btn"
                  disabled={allPage === Math.ceil(allTotal / allPageSize)}
                  onClick={() => { const p = allPage + 1; setAllPage(p); fetchAllLogs(p); }}
                >
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
