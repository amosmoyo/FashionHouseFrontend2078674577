import { useState } from 'react';
import '../AdminDashboard.css';
import './screens.css';

const MOCK_REQUESTS = [
  { id: 1, name: 'Jane Muthoni',  store: "Jane's Boutique", initials: 'JM', phone: '0712 345 678', time: 'Today 10:42 AM', location: 'Nairobi, Kenya',  unusual: false, status: 'pending' },
  { id: 2, name: 'Peter Kamau',   store: 'PK Fashion',      initials: 'PK', phone: '0723 456 789', time: 'Today 09:15 AM', location: 'Nairobi, Kenya',  unusual: false, status: 'pending' },
  { id: 3, name: 'Amina Hassan',  store: 'Amina Store',     initials: 'AH', phone: '0734 567 890', time: 'Today 08:30 AM', location: 'Mombasa, Kenya', unusual: true,  status: 'pending' },
  { id: 4, name: 'Grace Wanjiku', store: 'GW Styles',       initials: 'GW', phone: '0700 112 233', time: 'Yesterday',      location: 'Nairobi, Kenya',  unusual: false, status: 'approved' },
  { id: 5, name: 'David Ochieng', store: 'DO Fashion',      initials: 'DO', phone: '0756 001 002', time: 'Yesterday',      location: 'Kisumu, Kenya',   unusual: false, status: 'denied' },
];

const avatarColors = ['#f5e395', '#ffdada', '#d6e3ff', '#d1fae5', '#f5e395'];

export default function ResetRequestsScreen() {
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [tab, setTab] = useState('pending');

  const approve = id => setRequests(p => p.map(r => r.id === id ? { ...r, status: 'approved' } : r));
  const deny    = id => setRequests(p => p.map(r => r.id === id ? { ...r, status: 'denied'   } : r));

  const filtered = tab === 'all' ? requests : requests.filter(r => r.status === tab);

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  const summary = [
    { label: 'Pending Requests', val: requests.filter(r => r.status === 'pending').length,  cls: 'rr-summary-card--amber' },
    { label: 'Approved Today',   val: requests.filter(r => r.status === 'approved').length, cls: 'rr-summary-card--green' },
    { label: 'Denied',           val: requests.filter(r => r.status === 'denied').length,   cls: 'rr-summary-card--red'   },
  ];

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
          { key: 'pending',  label: 'Pending', count: pendingCount },
          { key: 'approved', label: 'Approved' },
          { key: 'denied',   label: 'Denied' },
          { key: 'all',      label: 'All' },
        ].map(t => (
          <button key={t.key} className={`ad-tab ${tab === t.key ? 'ad-tab--active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
            {t.count > 0 && <span className="ad-tab-badge">{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="ad-card">
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Seller / Store</th>
                <th>Contact</th>
                <th>Time &amp; Location</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="ad-avatar" style={{ background: avatarColors[i % avatarColors.length] }}>{r.initials}</div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: 14 }}>{r.name}</p>
                        <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{r.store}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p style={{ fontWeight: 700, color: 'var(--ad-primary)', fontSize: 13 }}>{r.phone}</p>
                  </td>
                  <td>
                    <p style={{ fontSize: 13 }}>{r.time}</p>
                    {r.unusual ? (
                      <div className="rr-unusual">
                        <span className="material-symbols-outlined">warning</span>
                        {r.location} — Unusual
                      </div>
                    ) : (
                      <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{r.location}</p>
                    )}
                  </td>
                  <td>
                    {r.status === 'pending'  && <span className="ad-badge ad-badge--amber">Pending</span>}
                    {r.status === 'approved' && <span className="ad-badge ad-badge--green">Approved</span>}
                    {r.status === 'denied'   && <span className="ad-badge ad-badge--red">Denied</span>}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {r.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button className="ad-btn ad-btn--danger" style={{ padding: '6px 14px', fontSize: 10 }} onClick={() => deny(r.id)}>Deny</button>
                        <button className="ad-btn ad-btn--approve" style={{ padding: '6px 14px', fontSize: 10 }} onClick={() => approve(r.id)}>Approve</button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>Actioned</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>
                    No requests in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="ad-pagination">
          <span className="ad-pagination-info">Showing {filtered.length} of {requests.length} requests</span>
          <div className="ad-pagination-btns">
            <button className="ad-pagination-btn" disabled><span className="material-symbols-outlined">chevron_left</span></button>
            <button className="ad-pagination-btn"><span className="material-symbols-outlined">chevron_right</span></button>
          </div>
        </div>
      </div>
    </div>
  );
}
