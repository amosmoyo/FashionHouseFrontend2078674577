import { useState } from 'react';
import '../AdminDashboard.css';
import './screens.css';

const SELLER_SESSIONS = [
  { name: 'Jane Muthoni',  store: "Jane's Boutique", initials: 'JM', ip: '41.90.12.44',   location: 'Nairobi',  device: 'Chrome / macOS',  lastSeen: 'Online now',      online: true  },
  { name: 'Peter Kamau',   store: 'PK Fashion',      initials: 'PK', ip: '105.163.4.12',  location: 'Nairobi',  device: 'Safari / iOS',    lastSeen: '12 min ago',      online: false },
  { name: 'Amina Hassan',  store: 'Amina Store',     initials: 'AH', ip: '102.0.4.200',   location: 'Mombasa',  device: 'Chrome / Windows', lastSeen: '1h 3m ago',      online: false },
  { name: 'Grace Wanjiku', store: 'GW Styles',       initials: 'GW', ip: '197.232.80.5',  location: 'Nairobi',  device: 'Firefox / Linux', lastSeen: 'Online now',      online: true  },
  { name: 'David Ochieng', store: 'DO Fashion',      initials: 'DO', ip: '41.80.200.33',  location: 'Kisumu',   device: 'Chrome / Android',lastSeen: '3h 20m ago',      online: false },
];

const CUSTOMER_SESSIONS = [
  { name: 'Fatuma Ali',    initials: 'FA', ip: '41.90.100.2',  location: 'Nairobi', device: 'Chrome / Android', lastSeen: 'Online now',  online: true  },
  { name: 'Brian Njoroge', initials: 'BN', ip: '102.0.1.55',   location: 'Nakuru',  device: 'Safari / iOS',     lastSeen: '5 min ago',   online: false },
  { name: 'Lucy Kamande',  initials: 'LK', ip: '196.216.3.99', location: 'Nairobi', device: 'Chrome / Windows', lastSeen: '20 min ago',  online: false },
  { name: 'John Mwangi',   initials: 'JM', ip: '41.90.44.12',  location: 'Mombasa', device: 'Chrome / macOS',   lastSeen: 'Online now',  online: true  },
];

const SECURITY_LOG = [
  { icon: 'lock_reset',  color: 'olive', title: 'Password Reset Approved',     detail: 'Jane Muthoni — reset link sent to jane@janesboutique.co.ke', time: '10:42 AM', type: 'info'    },
  { icon: 'warning',     color: 'amber', title: 'Unusual Login Location',       detail: 'Amina Hassan — reset request from Mombasa (normally Nairobi)', time: '08:30 AM', type: 'warn'    },
  { icon: 'block',       color: 'red',   title: 'Temp Password Expired',        detail: '"Urban Street Wear" — credentials expired, access locked',    time: '07:15 AM', type: 'danger'  },
  { icon: 'check_circle',color: 'teal',  title: 'Force Password Change Done',   detail: 'Peter Kamau — first-login password set successfully',         time: 'Yesterday', type: 'success' },
  { icon: 'gpp_bad',     color: 'red',   title: 'Failed Login Attempt (×3)',    detail: 'Unknown — IP 196.200.4.11 blocked after 3 failed attempts',   time: 'Yesterday', type: 'danger'  },
  { icon: 'lock_reset',  color: 'amber', title: 'Password Reset Denied',        detail: 'David Ochieng — request denied after failed identity check',  time: '2 days ago', type: 'warn'   },
];

const secIconStyle = {
  olive:  { bg: '#f5e395', color: '#685c1c' },
  amber:  { bg: '#fef3c7', color: '#92400e' },
  red:    { bg: '#fee2e2', color: '#991b1b' },
  teal:   { bg: '#d6e3ff', color: '#3d5c8e' },
};

export default function UserLogsScreen() {
  const [tab, setTab] = useState('sellers');
  const onlineCount = SELLER_SESSIONS.filter(s => s.online).length;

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
          {onlineCount} sellers online now
        </div>
        <div style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>Last refreshed: just now</div>
      </div>

      {/* Tabs */}
      <div className="ad-tabs">
        {[
          { key: 'sellers',   label: 'Seller Sessions' },
          { key: 'customers', label: 'Customer Sessions' },
          { key: 'security',  label: 'Security Log' },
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
                {SELLER_SESSIONS.map((s, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="ad-avatar">{s.initials}</div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</p>
                          <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.store}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.ip}</td>
                    <td style={{ fontSize: 13 }}>{s.location}</td>
                    <td style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.device}</td>
                    <td>
                      <span>
                        <span className={`ul-online-dot ${s.online ? 'ul-online-dot--on' : 'ul-online-dot--off'}`} />
                        <span style={{ fontSize: 13, fontWeight: s.online ? 600 : 400, color: s.online ? '#065f46' : 'var(--ad-on-muted)' }}>{s.lastSeen}</span>
                      </span>
                    </td>
                  </tr>
                ))}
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
                {CUSTOMER_SESSIONS.map((s, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="ad-avatar">{s.initials}</div>
                        <p style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</p>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.ip}</td>
                    <td style={{ fontSize: 13 }}>{s.location}</td>
                    <td style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{s.device}</td>
                    <td>
                      <span>
                        <span className={`ul-online-dot ${s.online ? 'ul-online-dot--on' : 'ul-online-dot--off'}`} />
                        <span style={{ fontSize: 13, fontWeight: s.online ? 600 : 400, color: s.online ? '#065f46' : 'var(--ad-on-muted)' }}>{s.lastSeen}</span>
                      </span>
                    </td>
                  </tr>
                ))}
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
          {SECURITY_LOG.map((e, i) => {
            const { bg, color } = secIconStyle[e.color];
            return (
              <div key={i} className="ul-security-row">
                <div className="ul-sec-icon" style={{ background: bg }}>
                  <span className="material-symbols-outlined" style={{ color }}>{e.icon}</span>
                </div>
                <div className="ul-sec-body">
                  <p className="ul-sec-title">{e.title}</p>
                  <p className="ul-sec-detail">{e.detail}</p>
                </div>
                <span className="ul-sec-time">{e.time}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
