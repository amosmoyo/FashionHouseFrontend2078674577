import { useState, useEffect } from 'react';
import { MoreHorizontal, ChevronLeft, ChevronRight, ShieldCheck, History, AlertTriangle } from 'lucide-react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';

export default function ManageUsersScreen({ token }) {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [dialog, setDialog] = useState(null);
  const pageSize = 10;

  const fetchUsers = async (p) => {
    setLoading(true);
    setError(null);
    try {
      const result = await authApi.getUsers({ page: p, pageSize, token });
      if (result.success) {
        setUsers(result.data);
        setTotalCount(result.totalCount);
        setTotalPages(result.totalPages || 1);
      } else {
        setError('Failed to load users.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (token) fetchUsers(1); }, [token]);

  const goToPage = (p) => { setPage(p); fetchUsers(p); };

  const toggleStatus = async (u) => {
    setTogglingId(u.id);
    const newStatus = !u.isActive;
    try {
      const result = await authApi.updateUserStatus({ userId: u.id, isActive: newStatus, token });
      if (result.success) {
        setUsers(prev => prev.map(x => x.id === u.id ? { ...x, isActive: newStatus } : x));
      } else {
        setDialog({ msg: result.message || 'Failed to update user status.' });
      }
    } catch {
      setDialog({ msg: 'Connection error. Please check your network and try again.' });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>User Registry</h1>
          <p>Manage administrative access, collaborator roles, and client status within the Kuluu ecosystem.</p>
        </div>
        <div>
          <button className="ad-btn ad-btn--ghost">Export CSV</button>
        </div>
      </div>

      <div className="ad-card">
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} className="mu-table-state">Loading users…</td></tr>
              )}
              {!loading && error && (
                <tr><td colSpan={6} className="mu-table-state mu-table-state--error">{error}</td></tr>
              )}
              {!loading && !error && users.length === 0 && (
                <tr><td colSpan={6} className="mu-table-state">No users found.</td></tr>
              )}
              {!loading && !error && users.map(u => (
                <tr key={u.id} className={!u.isActive ? 'mu-row-inactive' : ''}>
                  <td>
                    <div className="mu-name-cell">
                      <div className={`ad-avatar ${!u.isActive ? 'mu-avatar--inactive' : ''}`}>
                        {u.firstName[0]}{u.lastName[0]}
                      </div>
                      <div>
                        <p className="mu-full-name">{u.firstName} {u.lastName}</p>
                        <p className="mu-role-tag">{u.role}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`mu-email ${!u.isActive ? 'mu-email--struck' : ''}`}>{u.email}</span>
                  </td>
                  <td><span className="mu-cell-text">{u.phoneNumber || '—'}</span></td>
                  <td>
                    <span className="ad-badge ad-badge--muted">{u.role}</span>
                  </td>
                  <td>
                    <div className="mu-toggle-row">
                      <label className={`mu-toggle ${togglingId === u.id ? 'mu-toggle--busy' : ''}`}>
                        <input
                          type="checkbox"
                          checked={u.isActive}
                          disabled={togglingId === u.id}
                          onChange={() => toggleStatus(u)}
                        />
                        <span className="mu-toggle-track">
                          <span className="mu-toggle-thumb" />
                        </span>
                      </label>
                      <span className={`mu-status-label ${u.isActive ? 'mu-status-label--active' : 'mu-status-label--inactive'}`}>
                        {togglingId === u.id ? '…' : u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="mu-more-btn"><MoreHorizontal size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mu-table-footer">
          <p className="mu-table-count">Showing {users.length} of {totalCount} users</p>
          <div className="mu-pagination">
            <button className="mu-page-btn" onClick={() => goToPage(page - 1)} disabled={page === 1}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={`mu-page-btn ${page === i + 1 ? 'mu-page-btn--active' : ''}`}
                onClick={() => goToPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button className="mu-page-btn" onClick={() => goToPage(page + 1)} disabled={page === totalPages}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="mu-insight-cards">
        <div className="mu-insight-card mu-insight-card--accent">
          <ShieldCheck size={24} className="mu-insight-icon" />
          <h3>Access Control</h3>
          <p>4 users have administrative privileges. Review quarterly security clearance to maintain registry integrity.</p>
          <a href="#" className="mu-insight-link">
            Audit Permissions <ChevronRight size={12} />
          </a>
        </div>
        <div className="mu-insight-card">
          <History size={24} className="mu-insight-icon" />
          <h3>Recent Activity</h3>
          <p>Marcus Chen updated 12 product descriptions in the &quot;Noir Essence&quot; collection 2 hours ago.</p>
          <a href="#" className="mu-insight-link">
            View Audit Log <ChevronRight size={12} />
          </a>
        </div>
        <div className="mu-insight-card mu-insight-card--primary">
          <ShieldCheck size={24} className="mu-insight-icon" />
          <h3>Global Settings</h3>
          <p>Configure two-factor authentication and session timeouts for the entire administrative team.</p>
          <button className="ad-btn ad-btn--primary" style={{ marginTop: 4 }}>Manage Security</button>
        </div>
      </div>

      {dialog && (
        <div className="mu-dialog-overlay" onClick={() => setDialog(null)}>
          <div className="mu-dialog" onClick={e => e.stopPropagation()}>
            <div className="mu-dialog-icon">
              <AlertTriangle size={28} />
            </div>
            <h3 className="mu-dialog-title">Action Failed</h3>
            <p className="mu-dialog-msg">{dialog.msg}</p>
            <button className="ad-btn ad-btn--primary mu-dialog-btn" onClick={() => setDialog(null)}>
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
