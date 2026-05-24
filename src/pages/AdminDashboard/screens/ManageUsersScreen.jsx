import { useState, useEffect, useCallback } from 'react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';

const MOCK_USERS = [
  { id: 'KLU-7721', firstName: 'Jane',   lastName: 'Muthoni', email: 'jane@janesboutique.co.ke', phone: '0712 345 678', role: 'Owner',    firstLogin: 'completed', isActive: true  },
  { id: 'KLU-1092', firstName: 'Peter',  lastName: 'Kamau',   email: 'peter@pkfashion.co.ke',   phone: '0723 456 789', role: 'Owner',    firstLogin: 'pending',   isActive: true  },
  { id: 'KLU-4432', firstName: 'Amina',  lastName: 'Hassan',  email: 'amina@aminastore.co.ke',  phone: '—',            role: 'Owner',    firstLogin: 'expired',   isActive: true  },
  { id: 'KLU-9881', firstName: 'David',  lastName: 'Ochieng', email: '—',                        phone: '0756 001 002', role: 'Owner',    firstLogin: 'completed', isActive: true  },
  { id: 'KLU-0001', firstName: 'John',   lastName: 'Doe',     email: 'john@gmail.com',           phone: '0700 000 000', role: 'Customer', firstLogin: '—',         isActive: false },
  { id: 'KLU-5561', firstName: 'Grace',  lastName: 'Wanjiku', email: '—',                        phone: '—',            role: 'Owner',    firstLogin: 'pending',   isActive: true  },
];

const initials = u => `${u.firstName[0]}${u.lastName[0]}`.toUpperCase();

const FirstLoginCell = ({ status }) => {
  if (status === 'completed') return <span className="ad-badge ad-badge--green"><span style={{width:6,height:6,borderRadius:'50%',background:'#10b981',display:'inline-block'}}/>Completed</span>;
  if (status === 'pending')   return (
    <div>
      <span className="ad-badge ad-badge--amber"><span style={{width:6,height:6,borderRadius:'50%',background:'#f59e0b',display:'inline-block'}}/>Pending</span>
      <p className="mu-first-login-pending">Temp password active</p>
    </div>
  );
  if (status === 'expired')   return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span className="ad-badge ad-badge--red"><span style={{width:6,height:6,borderRadius:'50%',background:'#ef4444',display:'inline-block'}}/>Expired</span>
      <button className="mu-resend-btn">Resend</button>
    </div>
  );
  return <span style={{ color: 'var(--ad-on-muted)' }}>—</span>;
};

export default function ManageUsersScreen({ token }) {
  const [users, setUsers]       = useState(MOCK_USERS);
  const [tab, setTab]           = useState('sellers');
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(false);

  const filtered = users.filter(u => {
    const matchTab = tab === 'all' ? true : tab === 'sellers' ? u.role !== 'Customer' : u.role === 'Customer';
    const q = search.toLowerCase();
    const matchSearch = !q || u.firstName.toLowerCase().includes(q) || u.lastName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  const toggleStatus = async (userId) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: !u.isActive } : u));
  };

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Manage Users</h1>
          <p>View all registered users, first-login status, and account access.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="ad-search-wrap" style={{ maxWidth: 240 }}>
            <span className="material-symbols-outlined ad-search-icon">search</span>
            <input className="ad-search" placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="ad-card">
        {/* Filters */}
        <div className="mu-filters">
          <div className="ad-tabs" style={{ border: 'none', margin: 0 }}>
            {[
              { key: 'all',       label: 'All Users' },
              { key: 'sellers',   label: 'Sellers' },
              { key: 'customers', label: 'Customers' },
            ].map(t => (
              <button key={t.key} className={`ad-tab ${tab === t.key ? 'ad-tab--active' : ''}`} onClick={() => setTab(t.key)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="mu-view-select">
            VIEW: <select><option>Active Only</option><option>All Records</option></select>
          </div>
        </div>

        {/* Table */}
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Role</th>
                <th>Contact</th>
                <th>First Login</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} style={{ opacity: u.isActive ? 1 : 0.55 }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="ad-avatar" style={!u.isActive ? { filter: 'grayscale(1)' } : {}}>{initials(u)}</div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: 14 }}>{u.firstName} {u.lastName}</p>
                        <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>ID: {u.id}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="ad-badge ad-badge--muted">{u.role.toUpperCase()}</span>
                  </td>
                  <td>
                    <p style={{ fontSize: 13, textDecoration: !u.isActive ? 'line-through' : 'none', color: 'var(--ad-on-muted)' }}>{u.email}</p>
                    <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{u.phone}</p>
                  </td>
                  <td><FirstLoginCell status={u.firstLogin} /></td>
                  <td>
                    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: u.isActive ? 'var(--ad-primary)' : 'var(--ad-secondary)', textTransform: 'uppercase' }}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className={`ad-btn ${u.isActive ? 'ad-btn--ghost' : 'ad-btn--primary'}`}
                      style={{ padding: '6px 14px', fontSize: 10 }}
                      onClick={() => toggleStatus(u.id)}
                    >
                      {u.isActive ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer note */}
        <div style={{ padding: '16px 20px', background: 'var(--ad-surface-low)', borderTop: '1px solid var(--ad-outline-var)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--ad-outline)', flexShrink: 0 }}>info</span>
          <p style={{ fontSize: 12, color: 'var(--ad-on-muted)', lineHeight: 1.6 }}>
            <strong>First Login</strong> shows whether a seller has changed their admin-issued temporary password.
            Expired accounts must be resent an activation link. Pending accounts have a 24-hour window before credentials expire.
          </p>
        </div>
      </div>
    </div>
  );
}
