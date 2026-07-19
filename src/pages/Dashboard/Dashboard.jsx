import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, Users, Settings, LogOut,
  Package, CreditCard, TrendingUp, Bell, Search, User,
  UserPlus, AlertTriangle, CheckCircle, BarChart2,
  Eye, EyeOff, ChevronRight, ChevronLeft, MoreHorizontal,
  ShieldCheck, History, Lock, RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api.js';
import './Dashboard.css';

/* ── Shared sidebar config ── */
const sidebarConfig = {
  customer: {
    label: 'Customer Portal',
    subtitle: 'My Account',
    nav: [
      { icon: <LayoutDashboard size={18} />, label: 'Overview', key: 'overview' },
      { icon: <ShoppingBag size={18} />, label: 'My Orders', key: 'orders' },
      { icon: <Settings size={18} />, label: 'Profile', key: 'profile' },
    ],
  },
  seller: {
    label: 'Seller Center',
    subtitle: 'Merchant Dashboard',
    nav: [
      { icon: <LayoutDashboard size={18} />, label: 'Analytics', key: 'analytics' },
      { icon: <Package size={18} />, label: 'My Products', key: 'products' },
      { icon: <ShoppingBag size={18} />, label: 'Sales Log', key: 'sales' },
      { icon: <Settings size={18} />, label: 'Shop Settings', key: 'settings' },
    ],
  },
  admin: {
    label: 'Admin Control',
    subtitle: 'System Oversight',
    nav: [
      { icon: <LayoutDashboard size={18} />, label: 'Dashboard', key: 'dashboard' },
      { icon: <Users size={18} />, label: 'Users', key: 'users' },
      { icon: <Package size={18} />, label: 'Products', key: 'products' },
      { icon: <ShoppingBag size={18} />, label: 'Orders', key: 'orders' },
      { icon: <CreditCard size={18} />, label: 'Payments', key: 'payments' },
    ],
  },
};

const adminStats = [
  { icon: <Users size={28} />, label: 'Total Sellers', value: '1,284', trend: '+12% this month', up: true },
  { icon: <Package size={28} />, label: 'Total Products', value: '42,903', trend: 'Stable inventory', up: null },
  { icon: <ShoppingBag size={28} />, label: 'Total Orders', value: '8,521', trend: '+4.2k since yesterday', up: true },
  { icon: <CreditCard size={28} />, label: 'Gross Revenue', value: 'KES 1.42M', trend: 'Record high', up: true, highlight: true },
];

const activityFeed = [
  { icon: <UserPlus size={20} />, title: 'New Seller Application', time: '2m ago', body: '"Vanguard Apparel" submitted a request to join the footwear category. Verification pending.' },
  { icon: <AlertTriangle size={20} />, title: 'High Value Order Canceled', time: '15m ago', body: 'Order #88219 (KES 420,000) was canceled due to payment authentication failure.' },
  { icon: <Package size={20} />, title: 'Inventory Alert', time: '1h ago', body: '12 items from "Maison Noir" are below minimum stock thresholds.' },
  { icon: <CheckCircle size={20} />, title: 'System Update Successful', time: '4h ago', body: 'Core engine migrated to v4.2.1 without downtime. Optimization metrics improved by 14%.' },
];

const pulseMetrics = [
  { label: 'Order Completion Rate', value: '98.2%', pct: 98 },
  { label: 'Support Response Time', value: '1.2h', pct: 85 },
  { label: 'Active User Sessions', value: '4.2k', pct: 60 },
];

/* ── Users sub-views ── */
const CreateUserView = () => {
  const { token } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', idNumber: '', role: 'customer', password: '', confirm: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setFeedback({ type: 'error', msg: 'Passwords do not match.' });
      return;
    }
    setLoading(true);
    setFeedback(null);
    try {
      const result = await authApi.adminRegister({
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        phoneNumber: form.phone || undefined,
        idNumber: form.idNumber || undefined,
        role: form.role,
        token,
      });
      if (result.success) {
        setFeedback({ type: 'success', msg: `Account created for ${form.firstName} ${form.lastName}.` });
        setForm({ firstName: '', lastName: '', email: '', phone: '', idNumber: '', role: 'customer', password: '', confirm: '' });
      } else {
        setFeedback({ type: 'error', msg: result.errors?.[0] || 'Registration failed.' });
      }
    } catch {
      setFeedback({ type: 'error', msg: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="usr-view">
      <div className="db-page-header">
        <div>
<h1 className="db-page-title">Create User</h1>
          <p className="db-page-sub">Onboard new sellers or customers into the Kuluu ecosystem.</p>
        </div>
      </div>

      <div className="usr-form-card">
        {feedback && (
          <div className={`usr-feedback usr-feedback--${feedback.type}`}>{feedback.msg}</div>
        )}
        <form className="usr-form-grid" onSubmit={handleSubmit}>
          <div className="usr-field">
            <label className="usr-label">First Name</label>
            <input className="usr-input" type="text" placeholder="e.g. Sebastian" value={form.firstName} onChange={set('firstName')} required />
          </div>
          <div className="usr-field">
            <label className="usr-label">Last Name</label>
            <input className="usr-input" type="text" placeholder="e.g. Vael" value={form.lastName} onChange={set('lastName')} required />
          </div>
          <div className="usr-field">
            <label className="usr-label">Email Address</label>
            <input className="usr-input" type="email" placeholder="sebastian@example.com" value={form.email} onChange={set('email')} required />
          </div>
          <div className="usr-field">
            <label className="usr-label">Phone Number <span className="usr-optional">(Optional)</span></label>
            <input className="usr-input" type="tel" placeholder="254700000000" value={form.phone} onChange={set('phone')} />
          </div>
          <div className="usr-field">
            <label className="usr-label">ID Number <span className="usr-optional">(Optional)</span></label>
            <input className="usr-input" type="text" placeholder="e.g. 12345678" value={form.idNumber} onChange={set('idNumber')} />
          </div>
          <div className="usr-field">
            <label className="usr-label">User Role</label>
            <div className="usr-role-group">
              <label className={`usr-role-card ${form.role === 'customer' ? 'selected' : ''}`}>
                <input type="radio" name="role" value="customer" checked={form.role === 'customer'} onChange={set('role')} />
                <User size={22} />
                <div>
                  <p>Customer</p>
                  <span>Standard shopping access</span>
                </div>
              </label>
              <label className={`usr-role-card ${form.role === 'owner' ? 'selected' : ''}`}>
                <input type="radio" name="role" value="owner" checked={form.role === 'owner'} onChange={set('role')} />
                <Package size={22} />
                <div>
                  <p>Seller</p>
                  <span>Inventory &amp; sales management</span>
                </div>
              </label>
            </div>
          </div>
          <div className="usr-field">
            <label className="usr-label">Password</label>
            <div className="usr-pwd-wrap">
              <input className="usr-input" type={showPwd ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} required />
              <button type="button" className="usr-pwd-toggle" onClick={() => setShowPwd(v => !v)}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="usr-field">
            <label className="usr-label">Confirm Password</label>
            <div className="usr-pwd-wrap">
              <input className="usr-input" type={showPwd ? 'text' : 'password'} placeholder="••••••••" value={form.confirm} onChange={set('confirm')} required />
            </div>
          </div>
          <div className="usr-form-footer">
            <p className="usr-form-hint">All fields are required for professional verification.</p>
            <div className="usr-form-actions">
              <button type="button" className="db-btn-secondary" onClick={() => setForm({ firstName: '', lastName: '', email: '', phone: '', idNumber: '', role: 'User', password: '', confirm: '' })}>
                Cancel
              </button>
              <button type="submit" className="db-btn-primary" disabled={loading}>
                {loading ? 'Creating…' : 'Create Account'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="usr-info-cards">
        <div className="usr-info-card">
          <ShieldCheck size={28} className="usr-info-icon" />
          <h4>Identity Verification</h4>
          <p>Identity numbers are checked against our security registry to ensure marketplace integrity.</p>
        </div>
        <div className="usr-info-card">
          <UserPlus size={28} className="usr-info-icon" />
          <h4>Welcome Kit</h4>
          <p>New sellers receive an automated digital onboarding package containing branding guidelines.</p>
        </div>
        <div className="usr-info-card">
          <Lock size={28} className="usr-info-icon" />
          <h4>Data Privacy</h4>
          <p>All user credentials are encrypted via AES-256 and stored in compliant regional vaults.</p>
        </div>
      </div>
    </div>
  );
};

const ManageUsersView = () => {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const pageSize = 10;

  const fetchUsers = async (p) => {
    setLoading(true);
    setError(null);
    try {

      const result = await authApi.getUsers({ page: p, pageSize, token });
      
      if (result.success) {
        setUsers(result.data);cd 
        setTotalCount(result.totalCount);
        setTotalPages(result.totalPages || 1);
      } else {
        setError('Failed to load users.');
      }
    } catch (err) {
      console.error('getUsers failed:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (token) fetchUsers(1); }, [token]);

  const goToPage = (p) => { setPage(p); fetchUsers(p); };

  const [dialog, setDialog] = useState(null);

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
    <div className="usr-view">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">User Registry</h1>
          <p className="db-page-sub">Manage administrative access, collaborator roles, and client status within the Kuluu ecosystem.</p>
        </div>
        <div className="db-header-actions">
          <button className="db-btn-secondary">Export CSV</button>
        </div>
      </div>

      <div className="usr-table-card">
        <div className="usr-table-wrap">
          <table className="usr-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th className="usr-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} className="usr-table-state">Loading users…</td></tr>
              )}
              {!loading && error && (
                <tr><td colSpan={6} className="usr-table-state usr-table-error">{error}</td></tr>
              )}
              {!loading && !error && users.length === 0 && (
                <tr><td colSpan={6} className="usr-table-state">No users found.</td></tr>
              )}
              {!loading && !error && users.map(u => (
                <tr key={u.id} className={!u.isActive ? 'usr-row-inactive' : ''}>
                  <td>
                    <div className="usr-name-cell">
                      <div className={`usr-avatar ${!u.isActive ? 'inactive' : ''}`}>
                        {u.firstName[0]}{u.lastName[0]}
                      </div>
                      <div>
                        <p className="usr-full-name">{u.firstName} {u.lastName}</p>
                        <p className="usr-role-tag">{u.role}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`usr-email ${!u.isActive ? 'struck' : ''}`}>{u.email}</span>
                  </td>
                  <td><span className="usr-cell-text">{u.phoneNumber || '—'}</span></td>
                  <td>
                    <span className="usr-badge">{u.role}</span>
                  </td>
                  <td>
                    <div className="usr-toggle-row">
                      <label className={`usr-toggle ${togglingId === u.id ? 'usr-toggle-busy' : ''}`}>
                        <input
                          type="checkbox"
                          checked={u.isActive}
                          disabled={togglingId === u.id}
                          onChange={() => toggleStatus(u)}
                        />
                        <span className="usr-toggle-track">
                          <span className="usr-toggle-thumb" />
                        </span>
                      </label>
                      <span className={`usr-status-label ${u.isActive ? 'active' : 'inactive'}`}>
                        {togglingId === u.id ? '…' : u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </div>
                  </td>
                  <td className="usr-th-right">
                    <button className="usr-more-btn"><MoreHorizontal size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="usr-table-footer">
          <p className="usr-table-count">Showing {users.length} of {totalCount} users</p>
          <div className="usr-pagination">
            <button className="usr-page-btn" onClick={() => goToPage(page - 1)} disabled={page === 1}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={`usr-page-btn ${page === i + 1 ? 'active' : ''}`}
                onClick={() => goToPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button className="usr-page-btn" onClick={() => goToPage(page + 1)} disabled={page === totalPages}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="usr-insight-cards">
        <div className="usr-insight-card usr-insight-accent">
          <ShieldCheck size={24} className="usr-insight-icon" />
          <h3>Access Control</h3>
          <p>4 users have administrative privileges. Review quarterly security clearance to maintain registry integrity.</p>
          <a href="#" className="usr-insight-link">Audit Permissions <ChevronRight size={12} /></a>
        </div>
        <div className="usr-insight-card">
          <History size={24} className="usr-insight-icon" />
          <h3>Recent Activity</h3>
          <p>Marcus Chen updated 12 product descriptions in the &quot;Noir Essence&quot; collection 2 hours ago.</p>
          <a href="#" className="usr-insight-link">View Audit Log <ChevronRight size={12} /></a>
        </div>
        <div className="usr-insight-card usr-insight-primary">
          <ShieldCheck size={24} className="usr-insight-icon" />
          <h3>Global Settings</h3>
          <p>Configure two-factor authentication and session timeouts for the entire administrative team.</p>
          <button className="usr-insight-btn">Manage Security</button>
        </div>
      </div>

      {dialog && (
        <div className="usr-dialog-overlay" onClick={() => setDialog(null)}>
          <div className="usr-dialog" onClick={e => e.stopPropagation()}>
            <div className="usr-dialog-icon">
              <AlertTriangle size={28} />
            </div>
            <h3 className="usr-dialog-title">Action Failed</h3>
            <p className="usr-dialog-msg">{dialog.msg}</p>
            <button className="db-btn-primary usr-dialog-btn" onClick={() => setDialog(null)}>
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const ResetPasswordView = () => {
  const { token } = useAuth();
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
    setFeedback({ type: 'success', msg: `Password reset successfully for ${found.firstName} ${found.lastName}.` });
    setNewPwd('');
    setConfirmPwd('');
    setFound(null);
    setQuery('');
    setSearchError(null);
  };

  return (
    <div className="usr-view">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">Reset Password</h1>
          <p className="db-page-sub">Search a user by email, phone, or ID number to reset their password.</p>
        </div>
      </div>

      <div className="usr-reset-layout">
        <div className="usr-form-card">
          <h3 className="usr-section-title">Find User</h3>
          <form onSubmit={handleSearch} className="usr-search-form">
            <div className="usr-field">
              <label className="usr-label">Search By</label>
              <div className="usr-segmented">
                {['email', 'phone', 'idNumber'].map(f => (
                  <button
                    key={f}
                    type="button"
                    className={`usr-seg-btn ${searchField === f ? 'active' : ''}`}
                    onClick={() => { setSearchField(f); setQuery(''); setFound(null); setSearchError(null); }}
                  >
                    {f === 'email' ? 'Email' : f === 'phone' ? 'Phone' : 'ID Number'}
                  </button>
                ))}
              </div>
            </div>
            <div className="usr-field">
              <label className="usr-label">
                {searchField === 'email' ? 'Email Address' : searchField === 'phone' ? 'Phone Number' : 'ID Number'}
              </label>
              <div className="usr-search-row">
                <input
                  className="usr-input"
                  type={searchField === 'email' ? 'email' : 'text'}
                  placeholder={searchField === 'email' ? 'user@example.com' : searchField === 'phone' ? '+254 700 000 000' : 'National ID / Passport'}
                  value={query}
                  onChange={e => { setQuery(e.target.value); setFound(null); setSearchError(null); }}
                  required
                />
                <button type="submit" className="db-btn-primary usr-search-btn" disabled={searching}>
                  <Search size={16} />
                </button>
              </div>
            </div>
            {searchError && <p className="usr-feedback usr-feedback--error">{searchError}</p>}
          </form>

          {found && (
            <div className="usr-found-card">
              <div className="usr-found-header">
                <div className="usr-avatar">{found.firstName[0]}{found.lastName[0]}</div>
                <div>
                  <p className="usr-full-name">{found.firstName} {found.lastName}</p>
                  <p className="usr-role-tag">{found.role} · {found.active ? 'Active' : 'Suspended'}</p>
                </div>
              </div>
              <div className="usr-found-details">
                <p><span>Email</span>{found.email}</p>
                <p><span>Phone</span>{found.phoneNumber || '—'}</p>
                <p><span>Role</span>{found.role}</p>
                <p><span>Status</span>{found.isActive ? 'Active' : 'Suspended'}</p>
              </div>
            </div>
          )}
        </div>

        {found && (
          <div className="usr-form-card">
            <h3 className="usr-section-title">Set New Password</h3>
            {feedback && <div className={`usr-feedback usr-feedback--${feedback.type}`}>{feedback.msg}</div>}
            <form onSubmit={handleReset} className="usr-reset-form">
              <div className="usr-field">
                <label className="usr-label">New Password</label>
                <div className="usr-pwd-wrap">
                  <input
                    className="usr-input"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={newPwd}
                    onChange={e => setNewPwd(e.target.value)}
                    required
                  />
                  <button type="button" className="usr-pwd-toggle" onClick={() => setShowPwd(v => !v)}>
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="usr-field">
                <label className="usr-label">Confirm Password</label>
                <div className="usr-pwd-wrap">
                  <input
                    className="usr-input"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={confirmPwd}
                    onChange={e => setConfirmPwd(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="db-btn-primary usr-reset-submit" disabled={loading}>
                <RotateCcw size={15} />
                {loading ? 'Resetting…' : 'Reset Password'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Users overview landing (5-row preview) ── */
const UsersOverview = () => {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    authApi.getUsers({ page: 1, pageSize: 5, token })
      .then(r => { if (r.success) setUsers(r.data); })
      .finally(() => setLoading(false));
  }, [token]);

  return (
  <div className="usr-view">
    <div className="db-page-header">
      <div>
        <h1 className="db-page-title">User Registry</h1>
        <p className="db-page-sub">Manage administrative access, collaborator roles, and client status within the Kuluu ecosystem.</p>
      </div>
    </div>
    <div className="usr-table-card">
      <div className="usr-table-wrap">
        <table className="usr-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email Address</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="usr-table-state">Loading…</td></tr>}
            {!loading && users.map(u => (
              <tr key={u.id} className={!u.isActive ? 'usr-row-inactive' : ''}>
                <td>
                  <div className="usr-name-cell">
                    <div className={`usr-avatar ${!u.isActive ? 'inactive' : ''}`}>
                      {u.firstName[0]}{u.lastName[0]}
                    </div>
                    <div>
                      <p className="usr-full-name">{u.firstName} {u.lastName}</p>
                      <p className="usr-role-tag">{u.role}</p>
                    </div>
                  </div>
                </td>
                <td><span className={`usr-email ${!u.isActive ? 'struck' : ''}`}>{u.email}</span></td>
                <td><span className="usr-cell-text">{u.phoneNumber || '—'}</span></td>
                <td><span className="usr-badge">{u.role}</span></td>
                <td>
                  <span className={`usr-status-label ${u.isActive ? 'active' : 'inactive'}`}>
                    {u.isActive ? 'Active' : 'Suspended'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
  );
};

/* ── Admin dashboard layout ── */
const AdminDashboard = ({ logout, navigate }) => {
  const [activeView, setActiveView] = useState('dashboard');
  const usersOpen = activeView.startsWith('users');

  const renderMain = () => {
    if (activeView === 'users')         return <UsersOverview />;
    if (activeView === 'users.create')  return <CreateUserView />;
    if (activeView === 'users.manage')  return <ManageUsersView />;
    if (activeView === 'users.reset')   return <ResetPasswordView />;

    return (
      <>
        <div className="db-page-header">
          <div>
            <h1 className="db-page-title">Overview</h1>
            <p className="db-page-sub">Global operations and marketplace performance metrics.</p>
          </div>
          <div className="db-header-actions">
            <button className="db-btn-secondary">Export Report</button>
            <button className="db-btn-primary">Add New Product</button>
          </div>
        </div>

        <div className="db-stats-grid">
          {adminStats.map((s, i) => (
            <div key={i} className={`db-stat-card ${s.highlight ? 'db-stat-highlight' : ''}`}>
              <div className="db-stat-icon">{s.icon}</div>
              <p className="db-stat-label">{s.label}</p>
              <p className="db-stat-value">{s.value}</p>
              <div className={`db-stat-trend ${s.up === true ? 'up' : s.up === false ? 'down' : ''}`}>
                {s.up === true && <TrendingUp size={14} />}
                <span>{s.trend}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="db-lower-grid">
          <div className="db-activity-panel">
            <div className="db-panel-header">
              <h2 className="db-panel-title">Recent Activity</h2>
              <a href="#" className="db-view-all">View All Logs</a>
            </div>
            <div className="db-activity-list">
              {activityFeed.map((item, i) => (
                <div key={i} className={`db-activity-item ${i < activityFeed.length - 1 ? 'bordered' : ''}`}>
                  <div className="db-activity-icon">{item.icon}</div>
                  <div className="db-activity-body">
                    <div className="db-activity-row">
                      <h4>{item.title}</h4>
                      <span className="db-activity-time">{item.time}</span>
                    </div>
                    <p>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="db-right-panels">
            <div className="db-pulse-panel">
              <h3 className="db-panel-title">Marketplace Pulse</h3>
              <div className="db-pulse-list">
                {pulseMetrics.map((m, i) => (
                  <div key={i} className="db-pulse-item">
                    <div className="db-pulse-row">
                      <span>{m.label}</span>
                      <strong>{m.value}</strong>
                    </div>
                    <div className="db-pulse-bar">
                      <div className="db-pulse-fill" style={{ width: `${m.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="db-editorial-card">
              <img
                src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=800"
                alt="Editorial"
              />
              <div className="db-editorial-overlay">
                <span className="db-editorial-eyebrow">Internal Campaign</span>
                <h4>Winter &apos;24 Curated Atelier</h4>
                <p>Review new lookbook arrivals before global publication.</p>
              </div>
            </div>
          </div>
        </div>

        <footer className="db-footer">
          <span>Kuluu Fashion © 2024</span>
          <div className="db-footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Documentation</a>
            <a href="#">Security</a>
          </div>
        </footer>
      </>
    );
  };

  return (
    <div className="db-admin-shell">
      <header className="db-topbar">
        <Link to="/" className="db-topbar-brand">Kuluu Fashion</Link>
        <div className="db-topbar-search">
          <Search size={16} className="db-search-icon" />
          <input type="text" placeholder="Search studio..." />
        </div>
        <div className="db-topbar-actions">
          <button className="db-topbar-btn" aria-label="Notifications"><Bell size={20} /></button>
          <button className="db-topbar-btn" aria-label="Cart"><ShoppingBag size={20} /></button>
          <button className="db-topbar-btn" aria-label="Account"><User size={20} /></button>
        </div>
      </header>

      <aside className="db-sidebar">
        <div className="db-sidebar-header">
          <h2 className="db-sidebar-title">Admin Control</h2>
          <p className="db-sidebar-sub">System Oversight</p>
        </div>

        <nav className="db-sidebar-nav">
          {/* Dashboard */}
          <button
            className={`db-sidebar-btn ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>

          {/* Users — accordion */}
          <button
            className={`db-sidebar-btn ${usersOpen ? 'active' : ''}`}
            onClick={() => setActiveView(usersOpen ? 'dashboard' : 'users')}
          >
            <Users size={18} />
            <span>Users</span>
            <ChevronRight size={14} className={`db-chevron ${usersOpen ? 'open' : ''}`} />
          </button>
          {usersOpen && (
            <div className="db-subnav">
              <button
                className={`db-subnav-btn ${activeView === 'users.create' ? 'active' : ''}`}
                onClick={() => setActiveView('users.create')}
              >
                Create User
              </button>
              <button
                className={`db-subnav-btn ${activeView === 'users.manage' ? 'active' : ''}`}
                onClick={() => setActiveView('users.manage')}
              >
                Manage Users
              </button>
              <button
                className={`db-subnav-btn ${activeView === 'users.reset' ? 'active' : ''}`}
                onClick={() => setActiveView('users.reset')}
              >
                Reset Password
              </button>
            </div>
          )}

          {/* Products */}
          <button
            className={`db-sidebar-btn ${activeView === 'products' ? 'active' : ''}`}
            onClick={() => setActiveView('products')}
          >
            <Package size={18} />
            <span>Products</span>
          </button>

          {/* Orders */}
          <button
            className={`db-sidebar-btn ${activeView === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveView('orders')}
          >
            <ShoppingBag size={18} />
            <span>Orders</span>
          </button>

          {/* Payments */}
          <button
            className={`db-sidebar-btn ${activeView === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveView('payments')}
          >
            <CreditCard size={18} />
            <span>Payments</span>
          </button>
        </nav>

        <div className="db-system-health">
          <div className="db-health-dot" />
          <div>
            <p className="db-health-title">System Health</p>
            <p className="db-health-body">All modules operational. Global latency 42ms.</p>
          </div>
        </div>

        <button className="db-sidebar-btn db-logout" onClick={() => { logout(); navigate('/'); }}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </aside>

      <main className="db-main">
        {renderMain()}
      </main>
    </div>
  );
};

/* ── Seller / Customer simple layout ── */
/* ════════════════════════════════════════════════════════
   SELLER DASHBOARD — Jane's Boutique inventory SaaS
   ════════════════════════════════════════════════════════ */

/* ── static mock data ── */
const SD_ORDERS = [
  { id: 'ORD-2025-001', buyer: 'Jane Muthoni',   phone: '0712 345 678', items: 'Floral Maxi Dress x1',  total: 3500, paid: 3500, balance: 0,    method: 'M-Pesa',           status: 'Delivered', date: 'Jan 15' },
  { id: 'ORD-2025-002', buyer: 'Peter Kamau',     phone: '0723 456 789', items: 'Slim Chinos x2',       total: 5600, paid: 5600, balance: 0,    method: 'Cash',             status: 'Shipped',   date: 'Jan 17' },
  { id: 'ORD-2025-003', buyer: 'Amina Hassan',    phone: '0734 567 890', items: 'Leather Tote Bag x1',  total: 4200, paid: 2000, balance: 2200, method: 'M-Pesa',           status: 'Confirmed', date: 'Jan 18' },
  { id: 'ORD-2025-004', buyer: 'David Ochieng',   phone: '0745 678 901', items: 'Kids Hoodie + Blazer', total: 7300, paid: 7300, balance: 0,    method: 'M-Pesa',           status: 'Pending',   date: 'Jan 19' },
  { id: 'ORD-2025-005', buyer: 'Grace Wanjiku',   phone: '0756 789 012', items: 'Floral Maxi Dress x1', total: 3500, paid: 0,    balance: 3500, method: 'Cash on delivery', status: 'Pending',   date: 'Jan 20' },
  { id: 'ORD-2025-006', buyer: 'Samuel Njoroge',  phone: '0767 890 123', items: 'Slim Chinos x1',       total: 2800, paid: 2800, balance: 0,    method: 'M-Pesa',           status: 'Cancelled', date: 'Jan 14' },
];

const SD_PRODUCTS = [
  { id: 1, name: 'Floral Maxi Dress',  sku: 'WD-2938', cat: 'Women',       subcat: 'Dresses', variants: '3 sizes, 2 colors', price: 3500, stock: 7,  published: true,  featured: true  },
  { id: 2, name: "Men's Slim Chinos",  sku: 'MB-1102', cat: 'Men',         subcat: 'Bottoms', variants: '3 sizes, 2 colors', price: 2800, stock: 10, published: true,  featured: false },
  { id: 3, name: 'Kids Hoodie Set',    sku: 'CB-5541', cat: 'Children',    subcat: 'Boys',    variants: '2 sizes, 2 colors', price: 1800, stock: 9,  published: true,  featured: false },
  { id: 4, name: 'Leather Tote Bag',   sku: 'AB-9908', cat: 'Accessories', subcat: 'Bags',    variants: '1 size, 2 colors',  price: 4200, stock: 8,  published: true,  featured: true  },
  { id: 5, name: "Women's Blazer",     sku: 'WF-3301', cat: 'Women',       subcat: 'Formal',  variants: '3 sizes, 2 colors', price: 5500, stock: 3,  published: false, featured: false },
];

const SD_INVENTORY = [
  { product: 'Floral Maxi Dress',  cat: 'Women',       size: 'S',       color: 'Pink',  qty: 4, status: 'In stock'    },
  { product: 'Floral Maxi Dress',  cat: 'Women',       size: 'M',       color: 'Pink',  qty: 2, status: 'In stock'    },
  { product: 'Floral Maxi Dress',  cat: 'Women',       size: 'L',       color: 'White', qty: 1, status: 'Low stock'   },
  { product: "Men's Slim Chinos",  cat: 'Men',         size: '30',      color: 'Khaki', qty: 3, status: 'In stock'    },
  { product: "Men's Slim Chinos",  cat: 'Men',         size: '32',      color: 'Navy',  qty: 5, status: 'In stock'    },
  { product: "Men's Slim Chinos",  cat: 'Men',         size: '34',      color: 'Navy',  qty: 2, status: 'Low stock'   },
  { product: 'Kids Hoodie Set',    cat: 'Children',    size: '3-4yrs',  color: 'Grey',  qty: 6, status: 'In stock'    },
  { product: 'Kids Hoodie Set',    cat: 'Children',    size: '5-6yrs',  color: 'Red',   qty: 3, status: 'In stock'    },
  { product: 'Leather Tote Bag',   cat: 'Accessories', size: 'One size',color: 'Brown', qty: 8, status: 'In stock'    },
  { product: "Women's Blazer",     cat: 'Women',       size: 'S',       color: 'Black', qty: 0, status: 'Out of stock'},
];

const SD_REPORT_BARS = [
  { day: 'Mon 13', val: 4200  },
  { day: 'Tue 14', val: 0     },
  { day: 'Wed 15', val: 8400  },
  { day: 'Thu 16', val: 3500  },
  { day: 'Fri 17', val: 5600  },
  { day: 'Sat 18', val: 11800 },
  { day: 'Sun 19', val: 7300  },
];

const SD_TOP_PRODUCTS = [
  { name: "Women's Blazer",    units: 1, revenue: 5500 },
  { name: "Men's Slim Chinos", units: 3, revenue: 8400 },
  { name: 'Leather Tote Bag',  units: 2, revenue: 8400 },
  { name: 'Floral Maxi Dress', units: 2, revenue: 7000 },
  { name: 'Kids Hoodie Set',   units: 1, revenue: 1800 },
];

/* ── helpers ── */
function sdStatusClass(status) {
  const map = { Delivered: 'sd-pill-green', Shipped: 'sd-pill-blue', Confirmed: 'sd-pill-teal', Pending: 'sd-pill-amber', Cancelled: 'sd-pill-red' };
  return map[status] || 'sd-pill-amber';
}

function sdCatClass(cat) {
  const map = { Men: 'sd-cat-blue', Women: 'sd-cat-pink', Children: 'sd-cat-amber', Accessories: 'sd-cat-purple' };
  return map[cat] || 'sd-cat-blue';
}

function sdInvClass(status) {
  const map = { 'In stock': 'sd-inv-green', 'Low stock': 'sd-inv-amber', 'Out of stock': 'sd-inv-red' };
  return map[status] || '';
}

/* ── order helpers (shared by Dashboard + Orders screens) ── */
const ORDER_STATUSES = [
  { value: 0, label: 'Pending',   cls: 'sd-pill-amber' },
  { value: 1, label: 'Confirmed', cls: 'sd-pill-teal'  },
  { value: 2, label: 'Shipped',   cls: 'sd-pill-blue'  },
  { value: 3, label: 'Delivered', cls: 'sd-pill-green' },
  { value: 4, label: 'Cancelled', cls: 'sd-pill-red'   },
];
const PAYMENT_METHODS = ['M-Pesa', 'Cash', 'Bank', 'Other'];
const ORDER_TRANSITIONS = { 0: [1, 4], 1: [2, 4], 2: [3, 4], 3: [], 4: [] };
const EMPTY_ITEM = () => ({ variantId: '', quantity: 1, unitPrice: '', discount: 0 });

function orderStatusInfo(val) {
  return ORDER_STATUSES.find(s => s.value === val) || ORDER_STATUSES[0];
}

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* ── sub-screens ── */
const SdDashboardScreen = () => {
  const { token } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authApi.getSellerDashboardSummary({ token })
      .then(r => { if (r.success) setSummary(r); })
      .finally(() => setLoading(false));
  }, [token]);

  const fmt = v => v != null ? `KES ${Number(v).toLocaleString()}` : '—';
  const val = (key) => loading ? '…' : (summary?.[key] ?? '—');

  const recentOrders = summary?.recentOrders || [];

  return (
    <>
      <div className="sd-metrics">
        <div className="sd-metric-card">
          <span className="sd-metric-icon sd-icon-neutral material-symbols-outlined">inventory</span>
          <div>
            <p className="sd-metric-value">{val('totalProducts')}</p>
            <p className="sd-metric-label">Total products</p>
          </div>
        </div>
        <div className="sd-metric-card sd-metric-amber">
          <span className="sd-metric-icon sd-icon-amber material-symbols-outlined">warning</span>
          <div>
            <p className="sd-metric-value sd-val-amber">{val('lowStockAlerts')}</p>
            <p className="sd-metric-label">Low stock alerts</p>
          </div>
        </div>
        <div className="sd-metric-card">
          <span className="sd-metric-icon sd-icon-neutral material-symbols-outlined">local_shipping</span>
          <div>
            <p className="sd-metric-value">{val('ordersThisMonth')}</p>
            <p className="sd-metric-label">Orders this month</p>
          </div>
        </div>
        <div className="sd-metric-card sd-metric-teal">
          <span className="sd-metric-icon sd-icon-teal material-symbols-outlined">payments</span>
          <div>
            <p className="sd-metric-value sd-val-teal">{loading ? '…' : fmt(summary?.revenueThisMonth)}</p>
            <p className="sd-metric-label">Revenue this month</p>
          </div>
        </div>
      </div>

      <div className="sd-panel">
        <div className="sd-panel-header">
          <h3 className="sd-panel-title">Recent orders</h3>
        </div>
        <div className="sd-table-wrap">
          {loading && <p className="usr-table-state">Loading…</p>}
          {!loading && (
            <table className="sd-table">
              <thead>
                <tr>
                  <th>Order no.</th><th>Buyer name</th><th>Items</th><th>Amount</th><th>Status</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 && (
                  <tr><td colSpan={6} style={{textAlign:'center', padding:'24px', color:'#6b6b6b'}}>No orders yet this month.</td></tr>
                )}
                {recentOrders.map(o => {
                  const si = orderStatusInfo(o.status);
                  return (
                    <tr key={o.id}>
                      <td className="sd-order-id">{o.orderNumber}</td>
                      <td>{o.buyerName}</td>
                      <td>{o.itemCount} item{o.itemCount !== 1 ? 's' : ''}</td>
                      <td className="sd-amount">KES {Number(o.totalAmount).toLocaleString()}</td>
                      <td><span className={`sd-pill ${si.cls}`}>{si.label}</span></td>
                      <td className="sd-muted">{fmtDate(o.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
};

/* ── Categories — mirrors backend category table ── */
const CATEGORIES = [
  { id: 1,  name: 'Men',           parentId: null },
  { id: 2,  name: 'Women',         parentId: null },
  { id: 3,  name: 'Kids',          parentId: null },
  { id: 4,  name: 'Unisex',        parentId: null },
  { id: 5,  name: 'T-Shirts',      parentId: 1    },
  { id: 6,  name: 'Trousers',      parentId: 1    },
  { id: 7,  name: 'Shirts',        parentId: 1    },
  { id: 8,  name: 'Suits',         parentId: 1    },
  { id: 9,  name: 'Shoes',         parentId: 1    },
  { id: 10, name: 'Dresses',       parentId: 2    },
  { id: 11, name: 'Tops',          parentId: 2    },
  { id: 12, name: 'Skirts',        parentId: 2    },
  { id: 13, name: 'Handbags',      parentId: 2    },
  { id: 14, name: 'Heels',         parentId: 2    },
  { id: 15, name: 'Boys Tops',     parentId: 3    },
  { id: 16, name: 'Girls Tops',    parentId: 3    },
  { id: 17, name: 'Boys Bottoms',  parentId: 3    },
  { id: 18, name: 'Girls Bottoms', parentId: 3    },
  { id: 19, name: 'Kids Shoes',    parentId: 3    },
  { id: 20, name: 'Hoodies',       parentId: 4    },
  { id: 21, name: 'Caps & Hats',   parentId: 4    },
  { id: 22, name: 'Jackets',       parentId: 4    },
  { id: 23, name: 'Socks',         parentId: 4    },
  { id: 24, name: 'Accessories',   parentId: 4    },
];

const PARENT_CATEGORIES = CATEGORIES.filter(c => c.parentId === null);
const subCatsOf = parentId => CATEGORIES.filter(c => c.parentId === parentId);

const AddProductForm = ({ token, sizes, setSizes, sizeQty, setSizeQty, colors, setColors, colorInput, setColorInput, addColor, onSuccess, onClose, editProduct }) => {
  const isEdit = !!editProduct;

  const resolveParentId = () => {
    if (!isEdit) return 2;
    const cat = CATEGORIES.find(c => c.id === editProduct.categoryId);
    return cat?.parentId ?? cat?.id ?? 2;
  };

  const [form, setForm] = useState(() => ({
    name: isEdit ? editProduct.name : '',
    parentId: resolveParentId(),
    categoryId: isEdit ? editProduct.categoryId : 10,
    description: isEdit ? (editProduct.description || '') : '',
    price: isEdit ? String(editProduct.price) : '',
    discountPrice: isEdit ? (editProduct.discountPrice ? String(editProduct.discountPrice) : '') : '',
    isFeatured: isEdit ? editProduct.isFeatured : true,
    isPublished: isEdit ? editProduct.isPublished : true,
  }));
  const [imageUrls, setImageUrls] = useState(() => {
    if (!isEdit) return ['', '', '', '', ''];
    const urls = editProduct.imageUrls || (editProduct.mainImageUrl ? [editProduct.mainImageUrl] : []);
    return [...urls, '', '', '', '', ''].slice(0, 5);
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = field => e => setForm(prev => ({ ...prev, [field]: e.target.value }));
  const toggle = field => () => setForm(prev => ({ ...prev, [field]: !prev[field] }));

  const handleSubmit = async () => {
    if (!form.name.trim()) { setError('Product name is required.'); return; }
    if (!form.price)        { setError('Price is required.'); return; }

    const variants = [];
    colors.forEach(color => {
      Object.keys(sizes).forEach(size => {
        if (sizes[size]) {
          variants.push({ size, color, stockQty: parseInt(sizeQty[size]) || 0 });
        }
      });
    });
    if (variants.length === 0) { setError('Add at least one size and color variant.'); return; }

    const filledUrls = imageUrls.filter(u => u.trim());
    if (filledUrls.length === 0) { setError('Add at least one image URL.'); return; }

    setSaving(true);
    setError(null);
    const payload = {
      name: form.name.trim(),
      categoryId: Number(form.categoryId),
      description: form.description.trim(),
      price: parseFloat(form.price),
      discountPrice: form.discountPrice ? parseFloat(form.discountPrice) : null,
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
      imageUrls: filledUrls,
      variants,
      token,
    };
    const result = isEdit
      ? await authApi.updateSellerProduct({ id: editProduct.id, ...payload })
      : await authApi.createSellerProduct(payload);
    setSaving(false);
    if (!result.success) { setError(result.error || 'Failed to save product.'); return; }
    onSuccess();
  };

  return (
    <>
      <div className="sd-drawer-body">
        {error && <p className="usr-table-error" style={{margin:0}}>{error}</p>}

        <div className="sd-field">
          <label className="sd-label">Product name <span className="sd-required">*</span></label>
          <input className="sd-input" placeholder="e.g. Floral Maxi Dress" value={form.name} onChange={set('name')} />
        </div>

        <div className="sd-row-2">
          <div className="sd-field">
            <label className="sd-label">Category <span className="sd-required">*</span></label>
            <select className="sd-input" value={form.parentId} onChange={e => {
              const parentId = Number(e.target.value);
              const firstSub = subCatsOf(parentId)[0];
              setForm(prev => ({ ...prev, parentId, categoryId: firstSub ? firstSub.id : parentId }));
            }}>
              {PARENT_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="sd-field">
            <label className="sd-label">Subcategory <span className="sd-required">*</span></label>
            <select className="sd-input" value={form.categoryId} onChange={set('categoryId')}>
              {subCatsOf(form.parentId).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="sd-field">
          <label className="sd-label">Description</label>
          <textarea className="sd-input sd-textarea" rows={3} placeholder="Describe the product..." value={form.description} onChange={set('description')} />
        </div>

        <div className="sd-row-2">
          <div className="sd-field">
            <label className="sd-label">Price (KES) <span className="sd-required">*</span></label>
            <input className="sd-input" type="number" placeholder="0" value={form.price} onChange={set('price')} />
          </div>
          <div className="sd-field">
            <label className="sd-label">Discount amount <span className="sd-optional">(KES off)</span></label>
            <input className="sd-input" type="number" placeholder="0" value={form.discountPrice} onChange={set('discountPrice')} />
            {form.discountPrice && form.price && Number(form.discountPrice) > 0 && (
              <p className="sd-field-hint">Sale price: KES {(parseFloat(form.price) - parseFloat(form.discountPrice)).toLocaleString()}</p>
            )}
          </div>
        </div>

        <div className="sd-field">
          <label className="sd-label">Image URLs <span className="sd-required">*</span></label>
          <div className="sd-img-slots">
            {imageUrls.map((url, i) => (
              <div key={i} className="sd-img-slot-wrap">
                <div className="sd-img-slot" style={url ? {border:'1.5px solid #0f6e56', padding:0, overflow:'hidden'} : {}}>
                  {i === 0 && !url && <span className="sd-img-main-label">Main</span>}
                  {url
                    ? <img src={url} alt="" style={{width:'100%', height:'100%', objectFit:'cover'}} onError={e => { e.target.style.display='none'; }} />
                    : <span className="material-symbols-outlined sd-img-icon">add_photo_alternate</span>}
                </div>
                <input
                  className="sd-img-url-input"
                  placeholder={i === 0 ? 'Main image URL' : 'Image URL'}
                  value={url}
                  onChange={e => setImageUrls(prev => prev.map((u, j) => j === i ? e.target.value : u))}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="sd-field">
          <label className="sd-label">Sizes and stock <span className="sd-required">*</span></label>
          <div className="sd-sizes">
            {Object.keys(sizes).map(s => (
              <div key={s} className="sd-size-row">
                <label className="sd-size-check">
                  <input type="checkbox" checked={sizes[s]} onChange={() => setSizes(p => ({...p, [s]: !p[s]}))} />
                  <span>{s}</span>
                </label>
                {sizes[s] && (
                  <input className="sd-size-qty" type="number" placeholder="Qty" value={sizeQty[s]} onChange={e => setSizeQty(p => ({...p, [s]: e.target.value}))} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="sd-field">
          <label className="sd-label">Colors <span className="sd-required">*</span></label>
          <div className="sd-color-tags">
            {colors.map(c => (
              <span key={c} className="sd-color-tag">
                {c}
                <button className="sd-color-remove" onClick={() => setColors(p => p.filter(x => x !== c))}>×</button>
              </span>
            ))}
          </div>
          <div className="sd-color-add">
            <input className="sd-input" placeholder="Add color" value={colorInput} onChange={e => setColorInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addColor()} />
            <button className="sd-btn-secondary" onClick={addColor}>+</button>
          </div>
        </div>

        <div className="sd-field sd-toggles-row">
          <div className="sd-toggle-field">
            <span className="sd-label">Featured</span>
            <div className={`sd-toggle ${form.isFeatured ? 'sd-toggle-on' : ''}`} onClick={toggle('isFeatured')}><div className="sd-toggle-knob" /></div>
          </div>
          <div className="sd-toggle-field">
            <span className="sd-label">Published</span>
            <div className={`sd-toggle ${form.isPublished ? 'sd-toggle-on' : ''}`} onClick={toggle('isPublished')}><div className="sd-toggle-knob" /></div>
          </div>
        </div>
      </div>

      <div className="sd-drawer-footer">
        <button className="sd-btn-primary sd-btn-full" onClick={handleSubmit} disabled={saving}>
          {saving ? 'Saving…' : isEdit ? 'Update product' : 'Save product'}
        </button>
      </div>
    </>
  );
};

const EMPTY_SIZES = { S: false, M: false, L: false, XL: false, XXL: false };
const EMPTY_SIZE_QTY = { S: '', M: '', L: '', XL: '', XXL: '' };

const SdProductsScreen = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = async (p = 1) => {
    setLoading(true);
    setError(null);
    const result = await authApi.getSellerProducts({ page: p, pageSize: 10, token });
    setLoading(false);
    if (!result.success) { setError('Failed to load products.'); return; }
    setProducts(result.data || []);
    setTotalPages(result.totalPages || 1);
  };

  useEffect(() => { fetchProducts(1); }, [token]);

  /* ── drawer (add / edit) ── */
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [sizes, setSizes] = useState({ ...EMPTY_SIZES });
  const [sizeQty, setSizeQty] = useState({ ...EMPTY_SIZE_QTY });
  const [colors, setColors] = useState([]);
  const [colorInput, setColorInput] = useState('');

  const resetDrawerState = () => {
    setSizes({ ...EMPTY_SIZES });
    setSizeQty({ ...EMPTY_SIZE_QTY });
    setColors([]);
    setColorInput('');
  };

  const openAdd = () => {
    setEditProduct(null);
    resetDrawerState();
    setDrawerOpen(true);
  };

  const openEdit = (product) => {
    setEditProduct(product);
    const activeSizes = {};
    const activeSizeQty = {};
    const activeColors = new Set();
    (product.variants || []).forEach(v => {
      activeSizes[v.size] = true;
      activeSizeQty[v.size] = String(v.stockQty ?? '');
      if (v.color) activeColors.add(v.color);
    });
    setSizes({ ...EMPTY_SIZES, ...activeSizes });
    setSizeQty({ ...EMPTY_SIZE_QTY, ...activeSizeQty });
    setColors([...activeColors]);
    setColorInput('');
    setDrawerOpen(true);
  };

  const addColor = () => {
    const raw = colorInput.trim();
    const normalized = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
    if (normalized && !colors.map(c => c.toLowerCase()).includes(normalized.toLowerCase())) {
      setColors(prev => [...prev, normalized]);
      setColorInput('');
    }
  };

  /* ── publish toggle ── */
  const [togglingId, setTogglingId] = useState(null);

  const toggleStatus = async (p) => {
    setTogglingId(p.id);
    const result = await authApi.toggleSellerProductStatus({ id: p.id, token });
    setTogglingId(null);
    if (result.success) {
      setProducts(prev => prev.map(x => x.id === p.id ? { ...x, isPublished: result.isPublished } : x));
    }
  };

  /* ── featured toggle ── */
  const [featuringId, setFeaturingId] = useState(null);

  const toggleFeatured = async (p) => {
    setFeaturingId(p.id);
    const result = await authApi.toggleSellerProductFeatured({ id: p.id, token });
    setFeaturingId(null);
    if (result.success) {
      setProducts(prev => prev.map(x => x.id === p.id ? { ...x, isFeatured: result.isFeatured } : x));
    }
  };

  /* ── delete confirmation ── */
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    const result = await authApi.deleteSellerProduct({ id: deleteTarget.id, token });
    setDeleting(false);
    if (!result.success) { setDeleteError(result.error || 'Failed to delete.'); return; }
    setDeleteTarget(null);
    fetchProducts(page);
  };

  return (
    <>
      <div className="sd-panel">
        <div className="sd-panel-header">
          <h3 className="sd-panel-title">Products</h3>
          <button className="sd-btn-primary" onClick={openAdd}>
            <span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span>
            Add product
          </button>
        </div>
        <div className="sd-table-wrap">
          {loading && <p className="usr-table-state">Loading products…</p>}
          {error   && <p className="usr-table-error">{error}</p>}
          {!loading && !error && (
            <table className="sd-table">
              <thead>
                <tr>
                  <th>Product</th><th>Category</th><th>Variants</th><th>Price</th><th>Stock</th><th>Status</th><th>Featured</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className={!p.isPublished ? 'sd-row-dim' : ''}>
                    <td>
                      <div className="sd-product-cell">
                        {p.mainImageUrl
                          ? <img src={p.mainImageUrl} alt={p.name} className="sd-product-thumb" style={{objectFit:'cover'}} />
                          : <div className="sd-product-thumb" />}
                        <div>
                          <p className="sd-product-name">{p.name}</p>
                          <p className="sd-product-sku">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className={`sd-cat-badge ${sdCatClass(p.categoryName)}`}>{p.categoryName}</span></td>
                    <td className="sd-muted">{p.variantCount} variant{p.variantCount !== 1 ? 's' : ''}</td>
                    <td className="sd-amount">KES {Number(p.price).toLocaleString()}</td>
                    <td>{p.totalStock} units</td>
                    <td>
                      <div
                        className={`sd-toggle ${p.isPublished ? 'sd-toggle-on' : ''} ${togglingId === p.id ? 'sd-toggle-busy' : ''}`}
                        onClick={() => togglingId === null && toggleStatus(p)}
                        title={p.isPublished ? 'Published — click to unpublish' : 'Unpublished — click to publish'}
                      >
                        <div className="sd-toggle-knob" />
                      </div>
                    </td>
                    <td className="sd-center">
                      <span
                        className="material-symbols-outlined sd-star"
                        style={{
                          color: p.isFeatured ? '#d97706' : '#9ca3af',
                          fontVariationSettings: p.isFeatured ? "'FILL' 1" : "'FILL' 0",
                          opacity: featuringId === p.id ? 0.4 : 1,
                          cursor: featuringId === null ? 'pointer' : 'not-allowed',
                        }}
                        onClick={() => featuringId === null && toggleFeatured(p)}
                        title={p.isFeatured ? 'Featured — click to unfeature' : 'Not featured — click to feature'}
                      >star</span>
                    </td>
                    <td>
                      <div className="sd-actions">
                        <span className="material-symbols-outlined sd-action-icon" onClick={() => openEdit(p)}>edit</span>
                        <span className="material-symbols-outlined sd-action-icon sd-action-del" onClick={() => { setDeleteError(null); setDeleteTarget(p); }}>delete</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr><td colSpan={8} style={{textAlign:'center', padding:'32px', color:'#6b6b6b'}}>No products yet. Add your first product.</td></tr>
                )}
              </tbody>
            </table>
          )}
          {totalPages > 1 && (
            <div className="usr-pagination">
              <button className="usr-page-btn" disabled={page === 1} onClick={() => { setPage(p => p - 1); fetchProducts(page - 1); }}>Previous</button>
              <span className="usr-page-info">Page {page} of {totalPages}</span>
              <button className="usr-page-btn" disabled={page === totalPages} onClick={() => { setPage(p => p + 1); fetchProducts(page + 1); }}>Next</button>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit product drawer */}
      {drawerOpen && (
        <div className="sd-drawer-overlay" onClick={() => setDrawerOpen(false)}>
          <aside className="sd-drawer" onClick={e => e.stopPropagation()}>
            <div className="sd-drawer-header">
              <h3 className="sd-drawer-title">{editProduct ? 'Edit product' : 'Add new product'}</h3>
              <button className="sd-drawer-close" onClick={() => setDrawerOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <AddProductForm
              token={token}
              sizes={sizes} setSizes={setSizes}
              sizeQty={sizeQty} setSizeQty={setSizeQty}
              colors={colors} setColors={setColors}
              colorInput={colorInput} setColorInput={setColorInput}
              addColor={addColor}
              editProduct={editProduct}
              onSuccess={() => { setDrawerOpen(false); fetchProducts(page); }}
              onClose={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <div className="usr-dialog-overlay" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="usr-dialog" onClick={e => e.stopPropagation()}>
            <div className="usr-dialog-icon">
              <AlertTriangle size={28} />
            </div>
            <h3 className="usr-dialog-title">Delete product?</h3>
            <p className="usr-dialog-msg">
              <strong>{deleteTarget.name}</strong> will be permanently removed. This cannot be undone.
            </p>
            {deleteError && <p style={{color:'#b91c1c', fontSize:'13px', marginTop:'8px'}}>{deleteError}</p>}
            <div style={{display:'flex', gap:'10px', marginTop:'16px'}}>
              <button className="db-btn-secondary" style={{flex:1}} onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </button>
              <button className="db-btn-primary" style={{flex:1, background:'#b91c1c', borderColor:'#b91c1c'}} onClick={confirmDelete} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

function invStatus(qty) {
  if (qty === 0) return 'Out of stock';
  if (qty <= 3)  return 'Low stock';
  return 'In stock';
}

const SdInventoryScreen = () => {
  const { token } = useAuth();
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    authApi.getSellerInventory({ token })
      .then(r => {
        if (r.success) setVariants(r.data);
        else setError('Failed to load inventory.');
      })
      .catch(() => setError('Network error.'))
      .finally(() => setLoading(false));
  }, [token]);

  /* ── inline qty editing ── */
  const [editingId, setEditingId] = useState(null);
  const [editQty, setEditQty] = useState('');
  const editQtyRef = useRef('');
  const [savingId, setSavingId] = useState(null);

  const startEdit = (v) => {
    setEditingId(v.variantId);
    setEditQty(String(v.stockQty));
    editQtyRef.current = String(v.stockQty);
  };

  const cancelEdit = () => { setEditingId(null); setEditQty(''); };

  const saveQty = async (v) => {
    const quantity = parseInt(editQtyRef.current);
    if (isNaN(quantity) || quantity < 0) return;
    setSavingId(v.variantId);
    const result = await authApi.updateVariantQty({ variantId: v.variantId, quantity, token });
    setSavingId(null);
    if (result.success) {
      setVariants(prev => prev.map(x => x.variantId === v.variantId ? { ...x, stockQty: quantity } : x));
      setEditingId(null);
    }
  };

  /* ── summary counts ── */
  const total   = variants.length;
  const inStock = variants.filter(v => v.stockQty > 3).length;
  const low     = variants.filter(v => v.stockQty > 0 && v.stockQty <= 3).length;
  const out     = variants.filter(v => v.stockQty === 0).length;

  return (
    <>
      <div className="sd-inv-pills">
        <span className="sd-inv-pill">Total variants: <strong>{total}</strong></span>
        <span className="sd-inv-pill sd-inv-pill-green">In stock: <strong>{inStock}</strong></span>
        <span className="sd-inv-pill sd-inv-pill-amber">Low stock: <strong>{low}</strong></span>
        <span className="sd-inv-pill sd-inv-pill-red">Out of stock: <strong>{out}</strong></span>
      </div>
      <div className="sd-panel">
        <div className="sd-table-wrap">
          {loading && <p className="usr-table-state">Loading inventory…</p>}
          {error   && <p className="usr-table-error">{error}</p>}
          {!loading && !error && (
            <table className="sd-table">
              <thead>
                <tr>
                  <th>Product</th><th>Category</th><th>Size</th><th>Color</th><th>Stock qty</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {variants.length === 0 && (
                  <tr><td colSpan={6} style={{textAlign:'center', padding:'32px', color:'#6b6b6b'}}>No inventory found.</td></tr>
                )}
                {variants.map(v => {
                  const status = invStatus(v.stockQty);
                  const isEditing = editingId === v.variantId;
                  const isSaving  = savingId  === v.variantId;
                  return (
                    <tr key={v.variantId} className={status === 'Low stock' ? 'sd-row-low' : status === 'Out of stock' ? 'sd-row-out' : ''}>
                      <td>{v.productName}</td>
                      <td><span className={`sd-cat-badge ${sdCatClass(v.categoryName)}`}>{v.categoryName}</span></td>
                      <td>{v.size}</td>
                      <td>{v.color}</td>
                      <td>
                        {isEditing ? (
                          <div className="sd-qty-edit-row">
                            <input
                              className="sd-qty-input"
                              type="number"
                              min="0"
                              value={editQty}
                              onChange={e => { setEditQty(e.target.value); editQtyRef.current = e.target.value; }}
                              onKeyDown={e => { if (e.key === 'Enter') saveQty(v); if (e.key === 'Escape') cancelEdit(); }}
                              autoFocus
                            />
                            <button className="sd-qty-save" onClick={() => saveQty(v)} disabled={isSaving}>
                              {isSaving ? '…' : <span className="material-symbols-outlined" style={{fontSize:'16px'}}>check</span>}
                            </button>
                            <button className="sd-qty-cancel" onClick={cancelEdit}>
                              <span className="material-symbols-outlined" style={{fontSize:'16px'}}>close</span>
                            </button>
                          </div>
                        ) : (
                          <div className="sd-qty-cell">
                            {v.stockQty}
                            <span className="material-symbols-outlined sd-qty-edit" onClick={() => startEdit(v)}>edit</span>
                          </div>
                        )}
                      </td>
                      <td><span className={`sd-pill ${sdInvClass(status)}`}>{status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
};

const SdOrdersScreen = () => {
  const { token } = useAuth();

  /* ── list state ── */
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const searchRef = useRef('');

  const fetchOrders = async (p = 1, status = filterStatus, q = searchRef.current) => {
    setLoading(true); setError(null);
    const result = await authApi.getSellerOrders({ page: p, pageSize: 10, status, search: q || undefined, token });
    setLoading(false);
    if (!result.success) { setError('Failed to load orders.'); return; }
    setOrders(result.data || []);
    setTotalPages(result.totalPages || 1);
    setTotalCount(result.totalCount || 0);
  };

  useEffect(() => { fetchOrders(1); }, [token]);

  const applyFilter = (status) => {
    setFilterStatus(status); setPage(1);
    fetchOrders(1, status, searchRef.current);
  };

  const applySearch = (q) => {
    setSearch(q); searchRef.current = q; setPage(1);
    fetchOrders(1, filterStatus, q);
  };

  /* ── view / status drawer ── */
  const [viewOrder, setViewOrder] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNo, setTrackingNo] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState(null);

  const openView = async (o) => {
    setViewOrder(null); setViewLoading(true); setStatusError(null); setNewStatus(''); setTrackingNo('');
    const result = await authApi.getSellerOrderById({ id: o.id, token });
    setViewLoading(false);
    if (result.success) setViewOrder(result.order);
  };

  const handleStatusUpdate = async () => {
    if (newStatus === '') return;
    const statusVal = parseInt(newStatus);
    if (statusVal === 2 && !trackingNo.trim()) { setStatusError('Tracking number is required for Shipped.'); return; }
    setUpdatingStatus(true); setStatusError(null);
    const result = await authApi.updateSellerOrderStatus({ id: viewOrder.id, status: statusVal, trackingNumber: trackingNo || undefined, token });
    setUpdatingStatus(false);
    if (!result.success) { setStatusError(result.error); return; }
    setViewOrder(prev => ({ ...prev, status: statusVal }));
    setOrders(prev => prev.map(o => o.id === viewOrder.id ? { ...o, status: statusVal } : o));
    setNewStatus(''); setTrackingNo('');
  };

  /* ── new order drawer ── */
  const [newDrawerOpen, setNewDrawerOpen] = useState(false);
  const [buyer, setBuyer] = useState({ name: '', phone: '', email: '', address: '' });
  const [items, setItems] = useState([EMPTY_ITEM()]);
  const [payMethod, setPayMethod] = useState(0);
  const [mpesaReceipt, setMpesaReceipt] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const setBuyerField = f => e => setBuyer(prev => ({ ...prev, [f]: e.target.value }));
  const setItem = (i, f) => e => setItems(prev => prev.map((it, idx) => idx === i ? { ...it, [f]: e.target.value } : it));
  const addItem = () => setItems(prev => [...prev, EMPTY_ITEM()]);
  const removeItem = i => setItems(prev => prev.filter((_, idx) => idx !== i));

  const orderTotal = items.reduce((sum, it) => {
    const qty = parseInt(it.quantity) || 0;
    const price = parseFloat(it.unitPrice) || 0;
    const disc = parseFloat(it.discount) || 0;
    return sum + (qty * price - disc);
  }, 0);

  const balanceDue = orderTotal - (parseFloat(amountPaid) || 0);

  const openNewDrawer = () => {
    setBuyer({ name: '', phone: '', email: '', address: '' });
    setItems([EMPTY_ITEM()]);
    setPayMethod(0); setMpesaReceipt(''); setAmountPaid(''); setOrderNotes('');
    setSaveError(null); setNewDrawerOpen(true);
  };

  const handleCreateOrder = async () => {
    if (!buyer.name.trim()) { setSaveError('Buyer name is required.'); return; }
    if (!buyer.phone.trim()) { setSaveError('Phone is required.'); return; }
    if (items.some(it => !it.variantId)) { setSaveError('Select a variant for each item.'); return; }
    const paid = parseFloat(amountPaid) || 0;
    if (paid > orderTotal) { setSaveError('Amount paid cannot exceed the order total.'); return; }

    setSaving(true); setSaveError(null);
    const result = await authApi.createSellerOrder({
      buyerName: buyer.name.trim(),
      buyerPhone: buyer.phone.trim(),
      buyerEmail: buyer.email.trim() || undefined,
      deliveryAddress: buyer.address.trim() || undefined,
      items: items.map(it => ({
        variantId: it.variantId,
        quantity: parseInt(it.quantity) || 1,
        unitPrice: parseFloat(it.unitPrice) || 0,
        discount: parseFloat(it.discount) || 0,
      })),
      paymentMethod: payMethod,
      mpesaReceiptNo: mpesaReceipt.trim() || undefined,
      amountPaid: paid,
      notes: orderNotes.trim() || undefined,
      token,
    });
    setSaving(false);
    if (!result.success) { setSaveError(result.error); return; }
    setNewDrawerOpen(false);
    fetchOrders(1);
  };

  /* ── inventory variants for item picker ── */
  const [variants, setVariants] = useState([]);
  useEffect(() => {
    authApi.getSellerInventory({ token }).then(r => { if (r.success) setVariants(r.data); });
  }, [token]);

  const allowedNext = viewOrder ? ORDER_TRANSITIONS[viewOrder.status] || [] : [];

  return (
    <>
      <div className="sd-orders-bar">
        <div className="sd-orders-filters">
          <select className="sd-input sd-filter-select" value={filterStatus} onChange={e => applyFilter(e.target.value)}>
            <option value="">All statuses</option>
            {ORDER_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <div className="sd-search-wrap">
            <span className="material-symbols-outlined sd-search-icon">search</span>
            <input
              className="sd-input sd-search-input"
              placeholder="Search by buyer name or phone"
              value={search}
              onChange={e => applySearch(e.target.value)}
            />
          </div>
        </div>
        <button className="sd-btn-primary" onClick={openNewDrawer}>
          <span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span>
          New order
        </button>
      </div>

      <div className="sd-panel">
        <div className="sd-table-wrap">
          {loading && <p className="usr-table-state">Loading orders…</p>}
          {error   && <p className="usr-table-error">{error}</p>}
          {!loading && !error && (
            <table className="sd-table sd-table-orders">
              <thead>
                <tr>
                  <th>Order no.</th><th>Buyer</th><th>Phone</th><th>Items</th><th>Total</th><th>Paid</th><th>Balance</th><th>Payment</th><th>Status</th><th>Date</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 && (
                  <tr><td colSpan={11} style={{textAlign:'center', padding:'32px', color:'#6b6b6b'}}>No orders found.</td></tr>
                )}
                {orders.map(o => {
                  const si = orderStatusInfo(o.status);
                  return (
                    <tr key={o.id} className={o.status === 4 ? 'sd-row-dim' : ''}>
                      <td className="sd-order-id">{o.orderNumber}</td>
                      <td>{o.buyerName}</td>
                      <td className="sd-muted">{o.buyerPhone}</td>
                      <td>{o.itemCount} item{o.itemCount !== 1 ? 's' : ''}</td>
                      <td className="sd-amount">KES {Number(o.totalAmount).toLocaleString()}</td>
                      <td className="sd-amount">KES {Number(o.amountPaid).toLocaleString()}</td>
                      <td className={o.balanceDue > 0 ? 'sd-balance-due' : 'sd-muted'}>
                        {o.balanceDue > 0 ? `KES ${Number(o.balanceDue).toLocaleString()}` : '—'}
                      </td>
                      <td className="sd-muted">{PAYMENT_METHODS[o.paymentMethod] ?? '—'}</td>
                      <td><span className={`sd-pill ${si.cls}`}>{si.label}</span></td>
                      <td className="sd-muted">{fmtDate(o.createdAt)}</td>
                      <td><button className="sd-view-btn" onClick={() => openView(o)}>View</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {totalPages > 1 && (
            <div className="usr-pagination" style={{marginTop:'12px'}}>
              <button className="usr-page-btn" disabled={page === 1} onClick={() => { setPage(p => p - 1); fetchOrders(page - 1); }}>Previous</button>
              <span className="usr-page-info">Page {page} of {totalPages} ({totalCount} orders)</span>
              <button className="usr-page-btn" disabled={page === totalPages} onClick={() => { setPage(p => p + 1); fetchOrders(page + 1); }}>Next</button>
            </div>
          )}
        </div>
      </div>

      {/* ── View order drawer ── */}
      {(viewOrder || viewLoading) && (
        <div className="sd-drawer-overlay" onClick={() => { setViewOrder(null); setViewLoading(false); }}>
          <aside className="sd-drawer sd-drawer-wide" onClick={e => e.stopPropagation()}>
            <div className="sd-drawer-header">
              <h3 className="sd-drawer-title">{viewLoading ? 'Loading…' : viewOrder?.orderNumber}</h3>
              <button className="sd-drawer-close" onClick={() => { setViewOrder(null); setViewLoading(false); }}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {viewLoading && <div className="sd-drawer-body"><p className="usr-table-state">Loading order details…</p></div>}
            {viewOrder && (
              <div className="sd-drawer-body">
                {/* Buyer */}
                <p className="sd-section-heading">Buyer</p>
                <div className="sd-detail-grid">
                  <div><span className="sd-detail-label">Name</span><span>{viewOrder.buyerName}</span></div>
                  <div><span className="sd-detail-label">Phone</span><span>{viewOrder.buyerPhone}</span></div>
                  <div><span className="sd-detail-label">Email</span><span>{viewOrder.buyerEmail || '—'}</span></div>
                  <div><span className="sd-detail-label">Address</span><span>{viewOrder.deliveryAddress || '—'}</span></div>
                  {viewOrder.trackingNumber && <div><span className="sd-detail-label">Tracking</span><span>{viewOrder.trackingNumber}</span></div>}
                  {viewOrder.notes && <div><span className="sd-detail-label">Notes</span><span>{viewOrder.notes}</span></div>}
                </div>

                {/* Items */}
                <p className="sd-section-heading">Items</p>
                <table className="sd-table" style={{marginBottom:'12px'}}>
                  <thead><tr><th>Product</th><th>Size</th><th>Color</th><th>SKU</th><th>Qty</th><th>Unit</th><th>Disc.</th><th>Total</th></tr></thead>
                  <tbody>
                    {viewOrder.items.map(it => (
                      <tr key={it.id}>
                        <td>{it.productName}</td>
                        <td>{it.size}</td>
                        <td>{it.color}</td>
                        <td className="sd-muted" style={{fontSize:'11px'}}>{it.sku}</td>
                        <td>{it.quantity}</td>
                        <td className="sd-amount">KES {Number(it.unitPrice).toLocaleString()}</td>
                        <td className="sd-muted">{it.discount ? `KES ${it.discount}` : '—'}</td>
                        <td className="sd-amount">KES {Number(it.lineTotal).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Summary */}
                <div className="sd-order-summary">
                  <div className="sd-summary-row"><span>Total</span><span>KES {Number(viewOrder.totalAmount).toLocaleString()}</span></div>
                  <div className="sd-summary-row"><span>Paid</span><span>KES {Number(viewOrder.amountPaid).toLocaleString()}</span></div>
                  <div className={`sd-summary-row sd-summary-total ${viewOrder.balanceDue > 0 ? 'sd-balance-due' : ''}`}>
                    <span>Balance due</span>
                    <span>{viewOrder.balanceDue > 0 ? `KES ${Number(viewOrder.balanceDue).toLocaleString()}` : '—'}</span>
                  </div>
                </div>

                {/* Payments */}
                {viewOrder.payments?.length > 0 && (
                  <>
                    <p className="sd-section-heading">Payments</p>
                    {viewOrder.payments.map(pay => (
                      <div key={pay.id} className="sd-payment-row">
                        <span>{PAYMENT_METHODS[pay.method] ?? '—'}</span>
                        <span className="sd-amount">KES {Number(pay.amount).toLocaleString()}</span>
                        {pay.mpesaReceiptNo && <span className="sd-muted">Ref: {pay.mpesaReceiptNo}</span>}
                        <span className="sd-muted">{fmtDate(pay.paidAt)}</span>
                      </div>
                    ))}
                  </>
                )}

                {/* Status update */}
                {allowedNext.length > 0 && (
                  <>
                    <p className="sd-section-heading">Update status</p>
                    <div className="sd-field">
                      <label className="sd-label">Move to</label>
                      <select className="sd-input" value={newStatus} onChange={e => { setNewStatus(e.target.value); setStatusError(null); }}>
                        <option value="">— select —</option>
                        {allowedNext.map(v => {
                          const si = orderStatusInfo(v);
                          return <option key={v} value={v}>{si.label}</option>;
                        })}
                      </select>
                    </div>
                    {parseInt(newStatus) === 2 && (
                      <div className="sd-field">
                        <label className="sd-label">Tracking number <span className="sd-required">*</span></label>
                        <input className="sd-input" placeholder="e.g. TRK123456" value={trackingNo} onChange={e => setTrackingNo(e.target.value)} />
                      </div>
                    )}
                    {statusError && <p style={{color:'#b91c1c', fontSize:'13px'}}>{statusError}</p>}
                    <button className="sd-btn-primary" style={{marginTop:'8px'}} onClick={handleStatusUpdate} disabled={updatingStatus || newStatus === ''}>
                      {updatingStatus ? 'Updating…' : 'Update status'}
                    </button>
                  </>
                )}
                {allowedNext.length === 0 && (
                  <p className="sd-muted" style={{marginTop:'12px', fontSize:'13px'}}>
                    This order is <strong>{orderStatusInfo(viewOrder.status).label}</strong> — no further status changes allowed.
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ── New order drawer ── */}
      {newDrawerOpen && (
        <div className="sd-drawer-overlay" onClick={() => setNewDrawerOpen(false)}>
          <aside className="sd-drawer sd-drawer-wide" onClick={e => e.stopPropagation()}>
            <div className="sd-drawer-header">
              <h3 className="sd-drawer-title">Record new order</h3>
              <button className="sd-drawer-close" onClick={() => setNewDrawerOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="sd-drawer-body">
              <p className="sd-section-heading">Buyer details</p>
              <div className="sd-field">
                <label className="sd-label">Full name <span className="sd-required">*</span></label>
                <input className="sd-input" placeholder="e.g. Jane Muthoni" value={buyer.name} onChange={setBuyerField('name')} />
              </div>
              <div className="sd-row-2">
                <div className="sd-field">
                  <label className="sd-label">Phone <span className="sd-required">*</span></label>
                  <input className="sd-input" placeholder="254700000000" value={buyer.phone} onChange={setBuyerField('phone')} />
                </div>
                <div className="sd-field">
                  <label className="sd-label">Email <span className="sd-optional">(optional)</span></label>
                  <input className="sd-input" type="email" placeholder="email@example.com" value={buyer.email} onChange={setBuyerField('email')} />
                </div>
              </div>
              <div className="sd-field">
                <label className="sd-label">Delivery address <span className="sd-optional">(optional)</span></label>
                <textarea className="sd-input sd-textarea" rows={2} placeholder="e.g. Westlands, Nairobi" value={buyer.address} onChange={setBuyerField('address')} />
              </div>

              <p className="sd-section-heading">Order items</p>
              {items.map((it, i) => {
                const lineTotal = ((parseInt(it.quantity) || 0) * (parseFloat(it.unitPrice) || 0)) - (parseFloat(it.discount) || 0);
                return (
                  <div key={i} className="sd-order-item-row">
                    <select className="sd-input sd-order-sel" value={it.variantId} onChange={setItem(i, 'variantId')}>
                      <option value="">— pick variant —</option>
                      {variants.map(v => (
                        <option key={v.variantId} value={v.variantId}>
                          {v.productName} / {v.size} / {v.color}
                        </option>
                      ))}
                    </select>
                    <input className="sd-input sd-order-qty" type="number" min="1" placeholder="Qty" value={it.quantity} onChange={setItem(i, 'quantity')} />
                    <input className="sd-input sd-order-price" type="number" min="0" placeholder="Unit price" value={it.unitPrice} onChange={setItem(i, 'unitPrice')} />
                    <input className="sd-input sd-order-disc" type="number" min="0" placeholder="Discount" value={it.discount} onChange={setItem(i, 'discount')} />
                    <span className="sd-line-total">KES {lineTotal > 0 ? lineTotal.toLocaleString() : '0'}</span>
                    {items.length > 1 && (
                      <button className="sd-qty-cancel" onClick={() => removeItem(i)}>
                        <span className="material-symbols-outlined" style={{fontSize:'16px'}}>close</span>
                      </button>
                    )}
                  </div>
                );
              })}
              <button className="sd-add-item" onClick={addItem}>
                <span className="material-symbols-outlined" style={{fontSize:'16px'}}>add</span>
                Add another item
              </button>

              <div className="sd-order-summary">
                <div className="sd-summary-row sd-summary-total">
                  <span>Order total</span>
                  <span className="sd-val-teal">KES {orderTotal > 0 ? orderTotal.toLocaleString() : '0'}</span>
                </div>
              </div>

              <p className="sd-section-heading">Payment</p>
              <div className="sd-pay-methods">
                {PAYMENT_METHODS.map((m, idx) => (
                  <button key={idx} className={`sd-pay-btn ${payMethod === idx ? 'sd-pay-active' : ''}`} onClick={() => setPayMethod(idx)}>{m}</button>
                ))}
              </div>
              {payMethod === 0 && (
                <div className="sd-field" style={{marginTop:'10px'}}>
                  <label className="sd-label">M-Pesa receipt no.</label>
                  <input className="sd-input" placeholder="e.g. QHX7Y8Z9..." value={mpesaReceipt} onChange={e => setMpesaReceipt(e.target.value)} />
                </div>
              )}
              <div className="sd-row-2" style={{marginTop:'10px'}}>
                <div className="sd-field">
                  <label className="sd-label">Amount paid (KES)</label>
                  <input className="sd-input" type="number" min="0" placeholder="0" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} />
                </div>
                <div className="sd-field">
                  <label className="sd-label">Balance due</label>
                  <input className="sd-input sd-balance-input" readOnly value={balanceDue > 0 ? `KES ${balanceDue.toLocaleString()}` : '—'} />
                </div>
              </div>

              <div className="sd-field" style={{marginTop:'10px'}}>
                <label className="sd-label">Notes <span className="sd-optional">(optional)</span></label>
                <textarea className="sd-input sd-textarea" rows={2} placeholder="Any special instructions..." value={orderNotes} onChange={e => setOrderNotes(e.target.value)} />
              </div>

              {saveError && <p style={{color:'#b91c1c', fontSize:'13px', marginTop:'8px'}}>{saveError}</p>}
            </div>
            <div className="sd-drawer-footer">
              <button className="sd-btn-primary sd-btn-full" onClick={handleCreateOrder} disabled={saving}>
                {saving ? 'Saving…' : 'Save order'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

function periodDateRange(period) {
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  if (period === 'week') {
    const d = new Date(now); d.setDate(d.getDate() - 6);
    return { from: d.toISOString().slice(0, 10), to };
  }
  if (period === 'last') {
    const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const last  = new Date(now.getFullYear(), now.getMonth(), 0);
    return { from: first.toISOString().slice(0, 10), to: last.toISOString().slice(0, 10) };
  }
  // month
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  return { from: first.toISOString().slice(0, 10), to };
}

const STATUS_BAR_COLORS = {
  'sd-pill-green': '#15803d', 'sd-pill-blue': '#1d4ed8',
  'sd-pill-teal': '#0f6e56',  'sd-pill-amber': '#b45309', 'sd-pill-red': '#b91c1c',
};

const SdReportsScreen = () => {
  const { token } = useAuth();
  const [period, setPeriod] = useState('month');
  const [revenueBars, setRevenueBars] = useState([]);
  const [statusData, setStatusData] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { from, to } = periodDateRange(period);
    setLoading(true);
    Promise.all([
      authApi.getSellerRevenueReport({ from, to, token }),
      authApi.getSellerOrdersByStatus({ token }),
      authApi.getSellerTopProducts({ limit: 5, token }),
    ]).then(([revRes, statusRes, topRes]) => {
      if (revRes.success)    setRevenueBars(revRes.data);
      if (statusRes.success) setStatusData(statusRes);
      if (topRes.success)    setTopProducts(topRes.data);
      setLoading(false);
    });
  }, [period, token]);

  const maxRev = revenueBars.length ? Math.max(...revenueBars.map(b => b.revenue), 1) : 1;

  const statusCounts = statusData ? [
    { label: 'Pending',   count: statusData.pending,   cls: 'sd-pill-amber' },
    { label: 'Confirmed', count: statusData.confirmed,  cls: 'sd-pill-teal'  },
    { label: 'Shipped',   count: statusData.shipped,    cls: 'sd-pill-blue'  },
    { label: 'Delivered', count: statusData.delivered,  cls: 'sd-pill-green' },
    { label: 'Cancelled', count: statusData.cancelled,  cls: 'sd-pill-red'   },
  ] : [];
  const maxCount = statusCounts.length ? Math.max(...statusCounts.map(s => s.count), 1) : 1;

  const fmtBarLabel = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-KE', { day: 'numeric', month: 'short' });
  };

  return (
    <>
      <div className="sd-period-pills">
        {[['week','This week'],['month','This month'],['last','Last month']].map(([k, label]) => (
          <button key={k} className={`sd-period-pill ${period === k ? 'sd-period-active' : ''}`} onClick={() => setPeriod(k)}>{label}</button>
        ))}
      </div>

      {loading && <p className="usr-table-state">Loading reports…</p>}

      {!loading && (
        <>
          <div className="sd-report-grid">
            {/* Revenue bar chart */}
            <div className="sd-panel sd-report-chart-panel">
              <h4 className="sd-panel-title">Revenue by day</h4>
              {revenueBars.length === 0
                ? <p className="sd-muted" style={{padding:'24px 0', textAlign:'center'}}>No revenue data for this period.</p>
                : (
                  <div className="sd-bar-chart">
                    {revenueBars.map(b => (
                      <div key={b.date} className="sd-bar-col">
                        <span className="sd-bar-val">
                          {b.revenue >= 1000 ? `KES ${(b.revenue/1000).toFixed(1)}k` : `KES ${b.revenue}`}
                        </span>
                        <div className="sd-bar-track">
                          <div className="sd-bar-fill" style={{height:`${(b.revenue/maxRev)*100}%`}} />
                        </div>
                        <span className="sd-bar-day">{fmtBarLabel(b.date)}</span>
                      </div>
                    ))}
                  </div>
                )
              }
            </div>

            {/* Orders by status */}
            <div className="sd-panel sd-report-status-panel">
              <h4 className="sd-panel-title">Orders by status</h4>
              <div className="sd-status-bars">
                {statusCounts.map(s => (
                  <div key={s.label} className="sd-status-row">
                    <span className={`sd-pill ${s.cls}`}>{s.label}</span>
                    <div className="sd-status-track">
                      <div className="sd-status-fill" style={{width:`${(s.count/maxCount)*100}%`, background: STATUS_BAR_COLORS[s.cls]}} />
                    </div>
                    <span className="sd-status-count">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top products */}
          <div className="sd-panel">
            <div className="sd-panel-header">
              <h4 className="sd-panel-title">Top products</h4>
            </div>
            <div className="sd-table-wrap">
              {topProducts.length === 0
                ? <p className="sd-muted" style={{padding:'24px', textAlign:'center'}}>No sales data yet.</p>
                : (
                  <table className="sd-table">
                    <thead>
                      <tr><th>Product</th><th>Category</th><th>Units sold</th><th>Revenue</th></tr>
                    </thead>
                    <tbody>
                      {topProducts.map(p => (
                        <tr key={p.productId}>
                          <td>
                            <div className="sd-product-cell">
                              {p.mainImageUrl
                                ? <img src={p.mainImageUrl} alt={p.productName} className="sd-product-thumb" style={{objectFit:'cover'}} />
                                : <div className="sd-product-thumb" />}
                              <span>{p.productName}</span>
                            </div>
                          </td>
                          <td><span className={`sd-cat-badge ${sdCatClass(p.categoryName)}`}>{p.categoryName}</span></td>
                          <td>{p.unitsSold}</td>
                          <td className="sd-amount">KES {Number(p.revenue).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              }
            </div>
          </div>
        </>
      )}
    </>
  );
};

/* ══════════════════════════════════════════════
   BOOKS SCREEN
   ══════════════════════════════════════════════ */

function booksPeriodDates(period) {
  const now = new Date();
  if (period === 'week') {
    const from = new Date(now); from.setDate(from.getDate() - 6); from.setHours(0,0,0,0);
    return { from: from.toISOString().slice(0,10), to: now.toISOString().slice(0,10) };
  }
  if (period === 'last') {
    const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const to   = new Date(now.getFullYear(), now.getMonth(), 0);
    return { from: from.toISOString().slice(0,10), to: to.toISOString().slice(0,10) };
  }
  // month (default)
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  return { from: from.toISOString().slice(0,10), to: now.toISOString().slice(0,10) };
}

function fmtEntryDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-KE', { day: 'numeric', month: 'short' });
}

function pctChange(current, previous) {
  if (!previous || previous === 0) return null;
  const diff = ((current - previous) / Math.abs(previous)) * 100;
  return diff.toFixed(1);
}

const EXPENSE_CATEGORIES = ['Stock', 'Labour', 'Rent', 'Transport', 'Utilities', 'Other'];
const TYPE_PARAM = { all: '', income: '0', expense: '1' };

const EMPTY_FORM = () => ({ description: '', amount: '', category: 'Stock', date: new Date().toISOString().slice(0,10), payMethod: 'Cash', receipt: '' });

const SdBooksScreen = () => {
  const { token } = useAuth();

  /* ── period & filter state ── */
  const [period, setPeriod]         = useState('month');
  const [filterType, setFilterType] = useState('all');
  const [filterCat, setFilterCat]   = useState('all');
  const [page, setPage]             = useState(1);

  /* ── API data ── */
  const [summary, setSummary]       = useState(null);
  const [prevSummary, setPrevSummary] = useState(null);
  const [entries, setEntries]       = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [entriesLoading, setEntriesLoading] = useState(true);
  const [entriesError, setEntriesError]     = useState(null);

  /* ── drawer state ── */
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editEntry, setEditEntry]   = useState(null); // null = add mode, entry = edit mode
  const [saving, setSaving]         = useState(false);
  const [saveError, setSaveError]   = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast]           = useState(null);

  /* ── form state ── */
  const [form, setForm]             = useState(EMPTY_FORM());
  const [formErrors, setFormErrors] = useState({});
  const setF = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  /* ── fetch summary (current + previous period for % change) ── */
  const fetchSummary = async (p) => {
    setSummaryLoading(true);
    const { from, to } = booksPeriodDates(p);
    const [curr, prev] = await Promise.all([
      authApi.getBooksSummary({ period: p === 'last' ? 'lastmonth' : p, from, to, token }),
      authApi.getBooksEntriesPrev({ period: p, token }),
    ]);
    setSummary(curr.success ? curr : null);
    setPrevSummary(prev.success ? prev : null);
    setSummaryLoading(false);
  };

  /* ── fetch entries (server-side filtered + paginated) ── */
  const fetchEntries = async (p, fType, fCat, pg) => {
    setEntriesLoading(true);
    setEntriesError(null);
    const { from, to } = booksPeriodDates(p);
    const typeParam = TYPE_PARAM[fType];
    const result = await authApi.getBooksEntries({
      period: p === 'last' ? 'lastmonth' : p,
      from,
      to,
      type: typeParam,
      category: fCat !== 'all' ? fCat : undefined,
      page: pg,
      pageSize: 20,
      token,
    });
    setEntriesLoading(false);
    if (!result.success) { setEntriesError('Failed to load entries.'); return; }
    setEntries(result.data || []);
    setTotalCount(result.totalCount || 0);
    setTotalPages(result.totalPages || 1);
  };

  /* ── initial load + reload when period/filter/page changes ── */
  useEffect(() => {
    fetchSummary(period);
    setPage(1);
    fetchEntries(period, filterType, filterCat, 1);
  }, [period]);

  useEffect(() => {
    setPage(1);
    fetchEntries(period, filterType, filterCat, 1);
  }, [filterType, filterCat]);

  useEffect(() => {
    fetchEntries(period, filterType, filterCat, page);
  }, [page]);

  /* ── drawer helpers ── */
  const openAdd = () => {
    setEditEntry(null);
    setForm(EMPTY_FORM());
    setFormErrors({});
    setSaveError(null);
    setDrawerOpen(true);
  };

  const openEdit = (entry) => {
    setEditEntry(entry);
    setForm({
      description: entry.description,
      amount:      String(entry.amount),
      category:    entry.category || 'Stock',
      date:        entry.entryDate ? entry.entryDate.slice(0,10) : new Date().toISOString().slice(0,10),
      payMethod:   entry.paymentMethod || 'Cash',
      receipt:     entry.receiptNo || '',
    });
    setFormErrors({});
    setSaveError(null);
    setDrawerOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.description.trim()) errors.description = true;
    if (!form.amount || isNaN(parseFloat(form.amount)) || parseFloat(form.amount) <= 0) errors.amount = true;
    if (!form.category) errors.category = true;
    if (!form.date) errors.date = true;
    return errors;
  };

  const saveExpense = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setSaving(true);
    setSaveError(null);
    const payload = {
      description:   form.description.trim(),
      amount:        parseFloat(form.amount),
      category:      form.category,
      entryDate:     new Date(form.date).toISOString(),
      paymentMethod: form.payMethod,
      receiptNo:     form.receipt.trim() || undefined,
      token,
    };
    let result;
    if (editEntry) {
      result = await authApi.updateBooksExpense({ id: editEntry.id, ...payload });
    } else {
      result = await authApi.createBooksExpense(payload);
    }
    setSaving(false);
    if (!result.success) { setSaveError(result.error || 'Failed to save.'); return; }
    setDrawerOpen(false);
    showToast(editEntry ? 'Expense updated' : 'Expense added');
    fetchSummary(period);
    fetchEntries(period, filterType, filterCat, page);
  };

  const deleteEntry = async (entry) => {
    if (!entry.canDelete) return;
    setDeletingId(entry.id);
    const result = await authApi.deleteBooksExpense({ id: entry.id, token });
    setDeletingId(null);
    if (result.success) {
      showToast('Expense deleted');
      fetchSummary(period);
      fetchEntries(period, filterType, filterCat, page);
    }
  };

  /* ── derived values ── */
  const KES = v => `KES ${Math.abs(v).toLocaleString()}`;

  const income  = summary?.income    ?? 0;
  const expense = summary?.expenses  ?? 0;
  const profit  = summary?.netProfit ?? 0;

  const incomePct  = prevSummary ? pctChange(income,  prevSummary.income)    : null;
  const expensePct = prevSummary ? pctChange(expense, prevSummary.expenses)  : null;
  const profitPct  = prevSummary ? pctChange(profit,  prevSummary.netProfit) : null;

  const PERIODS = [['week','This week'],['month','This month'],['last','Last month'],['custom','Custom']];

  const TrendBadge = ({ pct, invertGood }) => {
    if (pct === null) return null;
    const num = parseFloat(pct);
    const isGood = invertGood ? num <= 0 : num >= 0;
    return (
      <div className={`bk-card-trend ${isGood ? 'bk-trend-up' : 'bk-trend-down'}`}>
        <span className="material-symbols-outlined" style={{fontSize:'14px'}}>{num >= 0 ? 'trending_up' : 'trending_down'}</span>
        <span>{num >= 0 ? '+' : ''}{pct}% vs last period</span>
      </div>
    );
  };

  return (
    <>
      {toast && <div className="bk-toast">{toast}</div>}

      {/* Period selector */}
      <div className="bk-period-bar">
        <div className="bk-period-group">
          {PERIODS.map(([k, label]) => (
            <button key={k} className={`bk-period-btn ${period === k ? 'bk-period-btn-active' : ''}`} onClick={() => setPeriod(k)}>{label}</button>
          ))}
        </div>
        <button className="bk-export-btn">
          <span className="material-symbols-outlined" style={{fontSize:'18px'}}>download</span>
          Export Report
        </button>
      </div>

      {/* Summary cards */}
      <div className="bk-cards">
        <div className="bk-card">
          <div>
            <p className="bk-card-label">Income</p>
            <p className="bk-card-value bk-val-income">{summaryLoading ? '…' : KES(income)}</p>
            <p className="bk-card-note">From your sales</p>
          </div>
          <TrendBadge pct={incomePct} invertGood={false} />
        </div>
        <div className="bk-card">
          <div>
            <p className="bk-card-label">Expenses</p>
            <p className="bk-card-value bk-val-expense">{summaryLoading ? '…' : KES(expense)}</p>
            <p className="bk-card-note">What you spent</p>
          </div>
          <TrendBadge pct={expensePct} invertGood={true} />
        </div>
        <div className="bk-card">
          <div>
            <p className="bk-card-label">Net Profit</p>
            <p className="bk-card-value" style={{color: profit >= 0 ? '#3b42c4' : '#e54b4b'}}>
              {summaryLoading ? '…' : (profit < 0 ? '−' : '') + KES(profit)}
            </p>
            <p className="bk-card-note">Income – Expenses</p>
          </div>
          <TrendBadge pct={profitPct} invertGood={false} />
        </div>
      </div>

      {/* All entries header + filters */}
      <div className="bk-entries-bar">
        <h3 className="bk-entries-title">All entries</h3>
        <div className="bk-entries-right">
          <div className="bk-filters">
            <select className="bk-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="all">All types</option>
              <option value="income">Income only</option>
              <option value="expense">Expenses only</option>
            </select>
            <select className="bk-select" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
              <option value="all">All categories</option>
              {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <button className="bk-add-btn" onClick={openAdd}>
            <span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span>
            Add expense
          </button>
        </div>
      </div>

      {/* Ledger table */}
      <div className="bk-table-wrap">
        <table className="bk-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Type</th>
              <th style={{width:'72px'}}></th>
            </tr>
          </thead>
          <tbody>
            {entriesLoading && (
              <tr><td colSpan={6} className="bk-empty">Loading…</td></tr>
            )}
            {!entriesLoading && entriesError && (
              <tr><td colSpan={6} className="bk-empty" style={{color:'#e54b4b'}}>{entriesError}</td></tr>
            )}
            {!entriesLoading && !entriesError && entries.length === 0 && (
              <tr><td colSpan={6} className="bk-empty">No entries for this period.</td></tr>
            )}
            {!entriesLoading && entries.map(e => {
              const isIncome = e.type === 'Income';
              const isDeleting = deletingId === e.id;
              return (
                <tr key={e.id} className="bk-row" style={isDeleting ? {opacity:0.4} : {}}>
                  <td className="bk-td-muted">{fmtEntryDate(e.entryDate)}</td>
                  <td className="bk-td-desc">{e.description}</td>
                  <td className="bk-td-muted">{e.category || '—'}</td>
                  <td className={`bk-td-amount ${isIncome ? 'bk-amount-income' : 'bk-amount-expense'}`}>
                    {e.formattedAmount || (isIncome ? '+ ' : '− ') + `KES ${e.amount.toLocaleString()}`}
                  </td>
                  <td>
                    <span className={`bk-type-pill ${isIncome ? 'bk-pill-income' : 'bk-pill-expense'}`}>
                      {e.type}
                    </span>
                  </td>
                  <td>
                    <div className="bk-row-actions">
                      {e.canEdit && (
                        <button className="bk-action-btn" onClick={() => openEdit(e)} title="Edit">
                          <span className="material-symbols-outlined" style={{fontSize:'16px'}}>edit</span>
                        </button>
                      )}
                      {e.canDelete && (
                        <button className="bk-del-btn" onClick={() => deleteEntry(e)} disabled={isDeleting} title="Delete">
                          <span className="material-symbols-outlined" style={{fontSize:'16px'}}>delete</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="bk-table-footer">
          <span className="bk-td-muted">
            {totalCount > 0 ? `Showing ${entries.length} of ${totalCount} entries` : 'No entries'}
          </span>
          {totalPages > 1 && (
            <div className="bk-pagination">
              <button className="bk-page-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <span className="bk-td-muted" style={{fontSize:'12px'}}>Page {page} of {totalPages}</span>
              <button className="bk-page-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit expense drawer */}
      {drawerOpen && (
        <div className="bk-overlay" onClick={() => setDrawerOpen(false)}>
          <aside className="bk-drawer" onClick={e => e.stopPropagation()}>
            <div className="bk-drawer-head">
              <h3 className="bk-drawer-title">{editEntry ? 'Edit expense' : 'Add expense'}</h3>
              <button className="bk-drawer-close" onClick={() => setDrawerOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="bk-drawer-body">
              {saveError && <p style={{color:'#ba1a1a', fontSize:'13px', background:'#ffdad6', borderRadius:'6px', padding:'8px 12px', margin:'0'}}>{saveError}</p>}

              <div className="bk-field">
                <label className="bk-label">What did you spend on? <span className="bk-req">*</span></label>
                <input
                  className={`bk-input ${formErrors.description ? 'bk-input-err' : ''}`}
                  type="text"
                  placeholder="e.g. Fabric for summer collection"
                  value={form.description}
                  onChange={setF('description')}
                />
                {formErrors.description && <span className="bk-err-msg">Required</span>}
              </div>

              <div className="bk-row2">
                <div className="bk-field">
                  <label className="bk-label">Amount (KES) <span className="bk-req">*</span></label>
                  <input
                    className={`bk-input ${formErrors.amount ? 'bk-input-err' : ''}`}
                    type="number"
                    min="0"
                    placeholder="0"
                    value={form.amount}
                    onChange={setF('amount')}
                  />
                  {formErrors.amount && <span className="bk-err-msg">Required</span>}
                </div>
                <div className="bk-field">
                  <label className="bk-label">Category <span className="bk-req">*</span></label>
                  <div className="bk-select-wrap">
                    <select className="bk-input bk-select-native" value={form.category} onChange={setF('category')}>
                      {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <span className="material-symbols-outlined bk-select-icon">expand_more</span>
                  </div>
                </div>
              </div>

              <div className="bk-row2">
                <div className="bk-field">
                  <label className="bk-label">Date <span className="bk-req">*</span></label>
                  <input className="bk-input" type="date" value={form.date} onChange={setF('date')} />
                </div>
                <div className="bk-field">
                  <label className="bk-label">Payment method</label>
                  <div className="bk-select-wrap">
                    <select className="bk-input bk-select-native" value={form.payMethod} onChange={setF('payMethod')}>
                      {['Cash','MPesa','Bank','Other'].map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <span className="material-symbols-outlined bk-select-icon">expand_more</span>
                  </div>
                </div>
              </div>

              <div className="bk-field">
                <label className="bk-label">M-Pesa receipt / ref</label>
                <input className="bk-input" type="text" placeholder="e.g. QHK7A2XZPL" value={form.receipt} onChange={setF('receipt')} />
                <span className="bk-helper">Leave blank if paid cash</span>
              </div>
            </div>

            <div className="bk-drawer-foot">
              <button className="bk-save-btn" onClick={saveExpense} disabled={saving}>
                {saving ? 'Saving…' : editEntry ? 'Save changes' : 'Save expense'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

/* ══════════════════════════════════════════════
   PROFILE & SETTINGS SCREEN
   ══════════════════════════════════════════════ */
const SdProfileScreen = ({ onProfileLoaded }) => {
  const { token } = useAuth();
  const [tab, setTab] = useState('info');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  const [pwd, setPwd]           = useState({ current: '', newPwd: '', confirm: '' });
  const [pwdError, setPwdError] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [toast, setToast] = useState(null);
  const setP = k => e => setPwd(p => ({ ...p, [k]: e.target.value }));

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  useEffect(() => {
    authApi.getSellerProfile({ token }).then(res => {
      if (res.success) {
        setProfile(res);
        if (onProfileLoaded) onProfileLoaded(res);
      }
      setLoading(false);
    });
  }, [token]);

  const savePassword = async () => {
    if (!pwd.current) { setPwdError('Current password is required.'); return; }
    if (!pwd.newPwd || !pwd.confirm) { setPwdError('All fields are required.'); return; }
    if (pwd.newPwd.length < 8) { setPwdError('New password must be at least 8 characters.'); return; }
    if (!/\d/.test(pwd.newPwd)) { setPwdError('New password must contain at least one number.'); return; }
    if (!/[#@!$%^&*]/.test(pwd.newPwd)) { setPwdError('New password must contain at least one special character (#, @, !, etc.).'); return; }
    if (pwd.newPwd !== pwd.confirm) { setPwdError('New password and confirm password do not match.'); return; }
    setPwdError('');
    setPwdSaving(true);
    const res = await authApi.changeSellerPassword({ token, currentPassword: pwd.current, newPassword: pwd.newPwd, confirmPassword: pwd.confirm });
    setPwdSaving(false);
    if (!res.success) { setPwdError(res.error || 'Failed to change password.'); return; }
    setPwd({ current: '', newPwd: '', confirm: '' });
    showToast('Password changed successfully');
  };

  const TABS = [['info','Personal info'],['password','Change password'],['store','Store details']];

  const avatarLetter = profile?.storeName?.[0]?.toUpperCase() || profile?.fullName?.[0]?.toUpperCase() || '?';

  return (
    <>
      {toast && <div className="bk-toast">{toast}</div>}

      <div className="pf-tabs">
        {TABS.map(([k, label]) => (
          <button key={k} className={`pf-tab ${tab === k ? 'pf-tab-active' : ''}`} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {/* ── Tab 1: Personal info ── */}
      {tab === 'info' && (
        <div className="pf-card">
          <div className="pf-approval-notice">
            <span className="material-symbols-outlined" style={{fontSize:'18px',flexShrink:0}}>info</span>
            To update your profile information, please contact the admin. All changes require admin approval.
          </div>

          {loading ? (
            <p className="pf-loading">Loading profile…</p>
          ) : profile ? (
            <>
              <div className="pf-avatar-row">
                <div className="pf-avatar-left">
                  <div className="pf-avatar">{avatarLetter}</div>
                  <div>
                    <h4 className="pf-name">{profile.fullName || `${profile.firstName} ${profile.lastName}`}</h4>
                    <p className="pf-url">{profile.storeName}</p>
                  </div>
                </div>
              </div>

              <div className="pf-grid">
                <div className="pf-field">
                  <label className="pf-label">First name</label>
                  <input className="pf-input pf-input-readonly" type="text" readOnly value={profile.firstName || ''} />
                </div>
                <div className="pf-field">
                  <label className="pf-label">Last name</label>
                  <input className="pf-input pf-input-readonly" type="text" readOnly value={profile.lastName || ''} />
                </div>
                <div className="pf-field">
                  <label className="pf-label">Phone number</label>
                  <input className="pf-input pf-input-readonly" type="tel" readOnly value={profile.phone || ''} />
                </div>
                <div className="pf-field">
                  <label className="pf-label">Email</label>
                  <input className="pf-input pf-input-readonly" type="email" readOnly value={profile.email || ''} />
                </div>
              </div>

              <div className="pf-field" style={{marginTop:'8px'}}>
                <label className="pf-label">Store name</label>
                <input className="pf-input pf-input-readonly" type="text" readOnly value={profile.storeName || ''} />
              </div>
            </>
          ) : (
            <p className="pf-loading">Could not load profile.</p>
          )}
        </div>
      )}

      {/* ── Tab 2: Change password ── */}
      {tab === 'password' && (
        <div className="pf-card" style={{maxWidth:'560px'}}>
          {pwdError && <p className="pf-err-banner">{pwdError}</p>}
          <div className="pf-pw-stack">
            {[
              { key:'current', label:'Current password', show: showCurrent, toggle: () => setShowCurrent(v => !v) },
              { key:'newPwd',  label:'New password',     show: showNew,     toggle: () => setShowNew(v => !v),     hint:'Min 8 characters · at least one number · one special character (#, @, !…)' },
              { key:'confirm', label:'Confirm new password', show: showConfirm, toggle: () => setShowConfirm(v => !v) },
            ].map(({ key, label, show, toggle, hint }) => (
              <div className="pf-field" key={key}>
                <label className="pf-label">{label} <span className="pf-req">*</span></label>
                {hint && <p className="pf-hint">{hint}</p>}
                <div className="pf-pw-wrap">
                  <input className="pf-input" type={show ? 'text' : 'password'} value={pwd[key]} onChange={setP(key)} placeholder="••••••••" style={{paddingRight:'40px'}} />
                  <button type="button" className="pf-pw-eye" onClick={toggle}>
                    <Eye size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="pf-footer">
            <button className="pf-cancel-btn" disabled={pwdSaving} onClick={() => { setPwd({ current:'', newPwd:'', confirm:'' }); setPwdError(''); }}>Cancel</button>
            <button className="pf-save-btn" disabled={pwdSaving} onClick={savePassword}>{pwdSaving ? 'Saving…' : 'Save changes'}</button>
          </div>
        </div>
      )}

      {/* ── Tab 3: Store details ── */}
      {tab === 'store' && (
        <div className="pf-card pf-store-soon" style={{maxWidth:'560px'}}>
          <span className="material-symbols-outlined pf-soon-icon">storefront</span>
          <h4 className="pf-soon-title">Shop setup coming soon</h4>
          <p className="pf-soon-sub">Once your shop is active you'll see your store URL, plan, status, and more here.</p>
        </div>
      )}
    </>
  );
};

/* ── Store Setup — shared constants ── */
const STORE_THEMES = [
  { key: 'elegant-fashion', name: 'Elegant — Fashion',     category: 'Fashion',     desc: 'Minimal, whitespace-heavy. Boutique feel.' },
  { key: 'minimal-fashion', name: 'Minimal — Fashion',     category: 'Fashion',     desc: 'Clean lines, bold typography. Modern look.' },
  { key: 'bold-fashion',    name: 'Bold — Fashion',        category: 'Fashion',     desc: 'High contrast. Strong visual identity.'    },
];
const FONT_PAIR_OPTIONS = [
  { key: 'classic', label: 'Classic — Playfair Display + Inter', heading: 'Playfair Display', body: 'Inter'         },
  { key: 'modern',  label: 'Modern — Poppins',                   heading: 'Poppins',          body: 'Poppins'       },
  { key: 'bold',    label: 'Bold — Oswald + Source Sans 3',      heading: 'Oswald',           body: 'Source Sans 3' },
];

const DEFAULT_BADGES = [
  { type: 'shipping', enabled: false, subtitle: 'On orders over KES 3,000' },
  { type: 'support',  enabled: false, subtitle: 'Chat us on WhatsApp' },
  { type: 'returns',  enabled: false, subtitle: '30-day return policy' },
  { type: 'discount', enabled: false, subtitle: 'Subscribe for exclusive deals' },
];
const BADGE_META = {
  shipping: { label: 'Free Shipping',  icon: 'local_shipping' },
  support:  { label: 'Support 24/7',   icon: 'headset_mic' },
  returns:  { label: 'Money Return',   icon: 'replay' },
  discount: { label: 'Order Discount', icon: 'sell' },
};

/* ── Store Setup Wizard ── */
const SdStoreSetupScreen = ({ onComplete }) => {
  const { token } = useAuth();
  const logoRef = useRef(null);
  const [step, setStep] = useState(1);
  const [apiThemes, setApiThemes] = useState([]);
  const [themesLoading, setThemesLoading] = useState(true);
  const [publishError, setPublishError] = useState(null);
  const [publishing, setPublishing] = useState(null);
  const [publishedStatus, setPublishedStatus] = useState(null);
  const [theme, setTheme] = useState('');
  const [branding, setBranding] = useState({ primaryColor: '#D4AF37', secondaryColor: '#1A1A1A', fontPair: 'classic', logoFile: null, logoPreview: null });
  const [heroSlides, setHeroSlides] = useState([{ title: '', subtitle: '', buttonText: 'Shop now', buttonLink: '/shop', imageFile: null, imagePreview: null }]);
  const [info, setInfo] = useState({ storeName: '', description: '', contactEmail: '', contactPhone: '', contactAddress: '', mapEmbedUrl: '', shippingPolicy: '', instagram: '', facebook: '', twitter: '', youtube: '', tiktok: '', whatsApp: '', sizeGuide: '' });
  const [badges, setBadges] = useState(DEFAULT_BADGES.map(b => ({ ...b })));
  const [faqs, setFaqs] = useState([]);
  const [faqOpen, setFaqOpen] = useState([]);

  const STEP_LABELS = ['Theme', 'Branding', 'Hero', 'Store info', 'Preview'];
  const TOTAL = STEP_LABELS.length;

  useEffect(() => {
    if (!token) { setThemesLoading(false); return; }
    authApi.getSellerStoreThemes({ token })
      .then(res => {
        if (res.success && res.data && res.data.length > 0) {
          setApiThemes(res.data);
          setTheme(res.data[0].slug);
        }
      })
      .finally(() => setThemesLoading(false));
  }, [token]);

  const pct = Math.round((step / TOTAL) * 100);
  const next = () => setStep(s => Math.min(s + 1, TOTAL));
  const back = () => setStep(s => Math.max(s - 1, 1));

  const addSlide = () => { if (heroSlides.length < 5) setHeroSlides(s => [...s, { title: '', subtitle: '', buttonText: 'Shop now', buttonLink: '/shop', imageFile: null, imagePreview: null }]); };
  const removeSlide = (idx) => setHeroSlides(s => s.filter((_, i) => i !== idx));
  const updateSlide = (idx, field, val) => setHeroSlides(s => s.map((sl, i) => i === idx ? { ...sl, [field]: val } : sl));
  const addFaq = () => { setFaqs(f => [...f, { question: '', answer: '' }]); setFaqOpen(f => [...f, true]); };
  const removeFaq = (idx) => { setFaqs(f => f.filter((_, i) => i !== idx)); setFaqOpen(f => f.filter((_, i) => i !== idx)); };
  const updateFaq = (idx, field, val) => setFaqs(f => f.map((q, i) => i === idx ? { ...q, [field]: val } : q));
  const toggleFaq = (idx) => setFaqOpen(f => f.map((v, i) => i === idx ? !v : v));

  const handlePublish = async (status) => {
    setPublishing(status); setPublishError(null);
    try {
      const themeRes = await authApi.updateStoreTheme({ token, themeSlug: theme });
      if (!themeRes.success) throw new Error(themeRes.error || 'Failed to save theme.');
      const brandRes = await authApi.updateStoreBranding({ token, primaryColor: branding.primaryColor, secondaryColor: branding.secondaryColor, fontPair: branding.fontPair });
      if (!brandRes.success) throw new Error(brandRes.error || 'Failed to save branding.');
      for (let i = 0; i < heroSlides.length; i++) {
        const s = heroSlides[i];
        if (!s.title) continue;
        const slideRes = await authApi.addHeroSlide({ token, title: s.title, subtitle: s.subtitle, imageUrl: '', buttonText: s.buttonText, buttonLink: s.buttonLink, sortOrder: i + 1 });
        if (!slideRes.success) throw new Error(slideRes.error || 'Failed to save hero slide.');
      }
      const infoRes = await authApi.updateStoreInfo({ token, storeName: info.storeName, about: info.description, contactEmail: info.contactEmail, contactPhone: info.contactPhone, contactAddress: info.contactAddress, mapEmbedUrl: info.mapEmbedUrl, shippingPolicy: info.shippingPolicy, faqJson: JSON.stringify(faqs), instagram: info.instagram, facebook: info.facebook, twitter: info.twitter, youtube: info.youtube, tiktok: info.tiktok, whatsApp: info.whatsApp, sizeGuide: info.sizeGuide, badges });
      if (!infoRes.success) throw new Error(infoRes.error || 'Failed to save store info.');
      const finalRes = status === 'Active' ? await authApi.publishStore({ token }) : await authApi.previewStore({ token });
      if (!finalRes.success) throw new Error(finalRes.error || 'Failed to finalise store.');
      setPublishing(null); setPublishedStatus(status);
      setTimeout(() => onComplete && onComplete(status), 1800);
    } catch (err) { setPublishing(null); setPublishError(err.message); }
  };

  const displayThemes = apiThemes.length > 0 ? apiThemes : STORE_THEMES;

  return (
    <div className="ss-wizard">
      {/* Stepper */}
      <div className="ss-stepper-wrap">
        <div className="ss-stepper">
          {STEP_LABELS.flatMap((label, i) => {
            const n = i + 1; const done = step > n; const active = step === n;
            const items = [
              <div key={`s${n}`} className="ss-step">
                <div className={`ss-step-circle ${done ? 'ss-step-circle--done' : active ? 'ss-step-circle--active' : ''}`}>
                  {done ? <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span> : n}
                </div>
                <span className={`ss-step-label ${done ? 'ss-step-label--done' : active ? 'ss-step-label--active' : ''}`}>{label}</span>
              </div>
            ];
            if (i < STEP_LABELS.length - 1) items.push(<div key={`l${n}`} className={`ss-step-line ${done ? 'ss-step-line--done' : ''}`} />);
            return items;
          })}
        </div>
        <div className="ss-progress-wrap">
          <div className="ss-progress-bar"><div className="ss-progress-fill" style={{ width: `${pct}%` }} /></div>
          <span className="ss-progress-pct">{pct}%</span>
        </div>
      </div>

      {/* Step 1 — Theme */}
      {step === 1 && (
        <div className="ss-body">
          <div className="ss-step-content">
            <h2 className="ss-step-title">Choose a theme</h2>
            <p className="ss-step-sub">Pick a template that best fits your store. You can change it later.</p>
            {themesLoading ? (
              <div className="ss-theme-grid">
                {[0, 1, 2].map(i => <div key={i} className="ss-theme-card ss-theme-card--skeleton" style={{ height: 220 }} />)}
              </div>
            ) : (
              <div className="ss-theme-grid">
                {displayThemes.map(t => {
                  const tKey = t.slug || t.key;
                  const sel = theme === tKey;
                  return (
                    <button key={tKey} className={`ss-theme-card ${sel ? 'ss-theme-card--selected' : ''}`} onClick={() => setTheme(tKey)}>
                      {sel && <div className="ss-theme-check"><span className="material-symbols-outlined" style={{ fontSize: 13 }}>check</span></div>}
                      <div className="ss-theme-thumb">
                        {t.previewImageUrl
                          ? <img src={t.previewImageUrl} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          : <div className="ss-thumb-layout"><div className="ss-tl-bar" /><div className="ss-tl-hero" /><div className="ss-tl-grid"><div /><div /><div /></div></div>
                        }
                      </div>
                      <p className="ss-theme-name">{t.name}</p>
                      <p className="ss-theme-desc">{t.desc || t.description}</p>
                      <div className={`ss-theme-btn ${sel ? 'ss-theme-btn--sel' : ''}`}>{sel ? 'Selected' : 'Select'}</div>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="ss-footer" style={{ justifyContent: 'flex-end' }}>
              <button className="sd-btn-primary" onClick={next} disabled={!theme}>Next step</button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2 — Branding */}
      {step === 2 && (
        <div className="ss-body">
          <div className="ss-step-content">
            <h2 className="ss-step-title">Brand your store</h2>
            <p className="ss-step-sub">Upload your logo and set your store's colours and typography.</p>
            <div className="ss-branding-grid">
              <div className="ss-brand-col">
                <span className="ss-field-label">Logo</span>
                <div className="ss-logo-zone" onClick={() => logoRef.current?.click()}>
                  {branding.logoPreview
                    ? <img src={branding.logoPreview} className="ss-logo-img" alt="logo" />
                    : <div className="ss-logo-placeholder"><span className="material-symbols-outlined ss-logo-icon">add_photo_alternate</span><p className="ss-logo-hint">Upload logo</p><p className="ss-logo-hint-sub">PNG or SVG, max 2 MB</p></div>
                  }
                  <div className="ss-logo-overlay"><span className="material-symbols-outlined" style={{ fontSize: 22 }}>upload</span>Change logo</div>
                  <input ref={logoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files[0]; if (f) setBranding(b => ({ ...b, logoFile: f, logoPreview: URL.createObjectURL(f) })); }} />
                </div>
              </div>
              <div className="ss-brand-col">
                <div className="ss-field" style={{ marginBottom: 20 }}>
                  <span className="ss-field-label">Typography</span>
                  <div className="ss-font-options">
                    {FONT_PAIR_OPTIONS.map(fp => (
                      <button key={fp.key} className={`ss-font-opt ${branding.fontPair === fp.key ? 'ss-font-opt--active' : ''}`} onClick={() => setBranding(b => ({ ...b, fontPair: fp.key }))}>
                        <div><p className="ss-font-opt-label">{fp.heading}</p><p className="ss-font-opt-desc">{fp.body}</p></div>
                        <span className="ss-font-opt-tag">{fp.key}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="ss-field">
                  <span className="ss-field-label">Colours</span>
                  <div className="ss-color-rows">
                    {[{ key: 'primaryColor', label: 'Primary' }, { key: 'secondaryColor', label: 'Secondary' }].map(c => (
                      <div key={c.key} className="ss-color-item">
                        <div className="ss-color-swatch" style={{ background: branding[c.key] }} />
                        <div className="ss-color-text"><span className="ss-color-name">{c.label}</span><span className="ss-color-hex">{branding[c.key]}</span></div>
                        <input type="color" className="ss-color-input" value={branding[c.key]} onChange={e => setBranding(b => ({ ...b, [c.key]: e.target.value }))} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="ss-footer">
              <button className="sd-btn-secondary" onClick={back}>Back</button>
              <button className="sd-btn-primary" style={{ marginLeft: 'auto' }} onClick={next}>Next step</button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3 — Hero */}
      {step === 3 && (
        <div className="ss-body">
          <div className="ss-step-content">
            <h2 className="ss-step-title">Hero banner</h2>
            <p className="ss-step-sub">Add up to 5 slides for your store's main banner. Only slides with a title are saved.</p>
            <div className="ss-slides-col">
              {heroSlides.map((sl, idx) => (
                <div key={idx} className="ss-slide-card">
                  <div className="ss-slide-head">
                    <span className="ss-slide-num">Slide {idx + 1}</span>
                    {heroSlides.length > 1 && (
                      <button className="ss-slide-del" onClick={() => removeSlide(idx)}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                      </button>
                    )}
                  </div>
                  <div className="ss-slide-row">
                    <label htmlFor={`slide-img-${idx}`} className="ss-slide-img-sm">
                      {sl.imagePreview
                        ? <img src={sl.imagePreview} className="ss-slide-img-sm-preview" alt="" />
                        : <div className="ss-slide-img-sm-ph"><span className="material-symbols-outlined">add_photo_alternate</span><span>Add image</span></div>
                      }
                      <input id={`slide-img-${idx}`} type="file" accept="image/*" style={{ display: 'none' }}
                        onChange={e => { const f = e.target.files[0]; if (f) updateSlide(idx, 'imagePreview', URL.createObjectURL(f)); }} />
                    </label>
                    <div className="ss-slide-fields-right">
                      <input className="sd-input" placeholder="Headline *" value={sl.title} onChange={e => updateSlide(idx, 'title', e.target.value)} />
                      <input className="sd-input" placeholder="Sub-headline" value={sl.subtitle} onChange={e => updateSlide(idx, 'subtitle', e.target.value)} />
                      <input className="sd-input" placeholder="Button text" value={sl.buttonText} onChange={e => updateSlide(idx, 'buttonText', e.target.value)} />
                      <input className="sd-input" placeholder="Button link" value={sl.buttonLink} onChange={e => updateSlide(idx, 'buttonLink', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
              {heroSlides.length < 5 && (
                <button className="sd-btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={addSlide}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add slide
                </button>
              )}
              <p className="ss-slide-count">{heroSlides.length} / 5 slides</p>
            </div>
            <div className="ss-footer">
              <button className="sd-btn-secondary" onClick={back}>Back</button>
              <button className="sd-btn-primary" style={{ marginLeft: 'auto' }} onClick={next}>Next step</button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4 — Store info */}
      {step === 4 && (
        <div className="ss-body">
          <div className="ss-step-content">
            <h2 className="ss-step-title">Store information</h2>
            <p className="ss-step-sub">Tell shoppers about your brand and how to reach you.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="ss-field-label">Store name <span style={{ color: '#b91c1c' }}>*</span></label>
                <input className="sd-input" placeholder="e.g. Eunike Fashion House" value={info.storeName} onChange={e => setInfo(i => ({ ...i, storeName: e.target.value }))} />
                <p className="ss-field-hint">This becomes your store URL — e.g. eunikefashionhouse.kuluu-store.com</p>
              </div>
              <div>
                <label className="ss-field-label">About your store</label>
                <textarea className="sd-input" rows={3} style={{ height: 'auto', paddingTop: 10 }} placeholder="Describe your brand, products, and what makes you unique..." value={info.description} onChange={e => setInfo(i => ({ ...i, description: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label className="ss-field-label">Contact email</label><input className="sd-input" type="email" placeholder="hello@mystore.com" value={info.contactEmail} onChange={e => setInfo(i => ({ ...i, contactEmail: e.target.value }))} /></div>
                <div><label className="ss-field-label">Contact phone</label><input className="sd-input" placeholder="+254 700 000 000" value={info.contactPhone} onChange={e => setInfo(i => ({ ...i, contactPhone: e.target.value }))} /></div>
              </div>
              <div><label className="ss-field-label">Store location</label><input className="sd-input" placeholder="e.g. Westlands, Nairobi" value={info.contactAddress} onChange={e => setInfo(i => ({ ...i, contactAddress: e.target.value }))} /></div>
              <div><label className="ss-field-label">Google Maps embed URL <span style={{ fontWeight: 400, color: '#6b6b6b' }}>(optional)</span></label><input className="sd-input" placeholder="https://maps.google.com/maps?q=..." value={info.mapEmbedUrl} onChange={e => setInfo(i => ({ ...i, mapEmbedUrl: e.target.value }))} /></div>
              <div>
                <label className="ss-field-label">Shipping policy</label>
                <textarea className="sd-input" rows={2} style={{ height: 'auto', paddingTop: 10 }} placeholder="e.g. Free delivery within Nairobi for orders above KES 2,000..." value={info.shippingPolicy} onChange={e => setInfo(i => ({ ...i, shippingPolicy: e.target.value }))} />
              </div>
              <div>
                <label className="ss-field-label">Social links <span style={{ fontWeight: 400, color: '#6b6b6b' }}>(optional)</span></label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                  <input className="sd-input" placeholder="WhatsApp — +254 712 345 678" value={info.whatsApp} onChange={e => setInfo(i => ({ ...i, whatsApp: e.target.value }))} />
                  <input className="sd-input" placeholder="Instagram — https://instagram.com/yourstore" value={info.instagram} onChange={e => setInfo(i => ({ ...i, instagram: e.target.value }))} />
                  <input className="sd-input" placeholder="Facebook — https://facebook.com/yourstore" value={info.facebook} onChange={e => setInfo(i => ({ ...i, facebook: e.target.value }))} />
                  <input className="sd-input" placeholder="TikTok — https://tiktok.com/@yourstore" value={info.tiktok} onChange={e => setInfo(i => ({ ...i, tiktok: e.target.value }))} />
                  <input className="sd-input" placeholder="Twitter / X — https://twitter.com/yourstore" value={info.twitter} onChange={e => setInfo(i => ({ ...i, twitter: e.target.value }))} />
                  <input className="sd-input" placeholder="YouTube — https://youtube.com/@yourstore" value={info.youtube} onChange={e => setInfo(i => ({ ...i, youtube: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="ss-field-label">Size guide <span style={{ fontWeight: 400, color: '#6b6b6b' }}>(optional — fashion sellers only)</span></label>
                <textarea className="sd-input" rows={3} style={{ height: 'auto', paddingTop: 10 }} placeholder={"S = Bust 34\", Waist 28\"\nM = Bust 36\", Waist 30\"\nL = Bust 38\", Waist 32\""} value={info.sizeGuide} onChange={e => setInfo(i => ({ ...i, sizeGuide: e.target.value }))} />
              </div>
              <div>
                <label className="ss-field-label">Trust badges <span style={{ fontWeight: 400, color: '#6b6b6b' }}>(shown on your storefront)</span></label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                  {badges.map((badge, idx) => (
                    <div key={badge.type} className="ss-badge-row">
                      <div className={`sd-toggle ${badge.enabled ? 'sd-toggle-on' : ''}`} onClick={() => setBadges(b => b.map((x, i) => i === idx ? { ...x, enabled: !x.enabled } : x))}><div className="sd-toggle-knob" /></div>
                      <span className="material-symbols-outlined ss-badge-icon">{BADGE_META[badge.type].icon}</span>
                      <span className="ss-badge-label">{BADGE_META[badge.type].label}</span>
                      <input
                        className="sd-input ss-badge-subtitle"
                        placeholder="Subtitle shown to shoppers"
                        value={badge.subtitle}
                        disabled={!badge.enabled}
                        onChange={e => setBadges(b => b.map((x, i) => i === idx ? { ...x, subtitle: e.target.value } : x))}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span className="ss-field-label" style={{ margin: 0 }}>FAQs</span>
                  <button className="sd-btn-secondary" style={{ padding: '5px 12px', fontSize: 12 }} onClick={addFaq}>+ Add FAQ</button>
                </div>
                {faqs.map((faq, idx) => (
                  <div key={idx} className="ss-faq-item">
                    <div className="ss-faq-item-head" onClick={() => toggleFaq(idx)}>
                      <span className="ss-faq-q-text">{faq.question || `FAQ ${idx + 1}`}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button className="ss-slide-del" onClick={e => { e.stopPropagation(); removeFaq(idx); }}><span className="material-symbols-outlined" style={{ fontSize: 14 }}>delete</span></button>
                        <span className={`ss-faq-chevron ${faqOpen[idx] ? 'ss-faq-chevron--open' : ''}`}>▾</span>
                      </div>
                    </div>
                    {faqOpen[idx] && (
                      <div className="ss-faq-body">
                        <input className="sd-input" placeholder="Question" value={faq.question} onChange={e => updateFaq(idx, 'question', e.target.value)} style={{ marginBottom: 8 }} />
                        <textarea className="sd-input" rows={2} style={{ height: 'auto', paddingTop: 8 }} placeholder="Answer" value={faq.answer} onChange={e => updateFaq(idx, 'answer', e.target.value)} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="ss-footer">
              <button className="sd-btn-secondary" onClick={back}>Back</button>
              <button className="sd-btn-primary" style={{ marginLeft: 'auto' }} onClick={next}>Next step</button>
            </div>
          </div>
        </div>
      )}

      {/* Step 5 — Publish */}
      {step === 5 && (
        <div className="ss-body">
          <div className="ss-step-content">
            <h2 className="ss-step-title">Ready to launch?</h2>
            <p className="ss-step-sub">Review your choices then go live or save a draft to keep tweaking.</p>
            {publishedStatus ? (
              <div className="ss-published-banner">
                <span className="material-symbols-outlined ss-published-icon">check_circle</span>
                <div>
                  <p className="ss-published-title">{publishedStatus === 'Active' ? 'Your store is live!' : 'Saved as draft'}</p>
                  <p className="ss-published-sub">Taking you to your store dashboard…</p>
                </div>
              </div>
            ) : (
              <>
                {publishError && <div className="ss-pub-error"><span className="material-symbols-outlined" style={{ fontSize: 16 }}>error</span>{publishError}</div>}
                <div className="ss-pub-options-card">
                  <div className="ss-pub-option">
                    <span className="material-symbols-outlined" style={{ fontSize: 28, color: '#0f6e56' }}>rocket_launch</span>
                    <div className="ss-pub-option-text">
                      <p className="ss-pub-opt-title">Go live now</p>
                      <p className="ss-pub-opt-sub">Publish your store immediately. Shoppers can discover and buy from you right away.</p>
                    </div>
                    <button className="ss-pub-action-btn ss-pub-action-btn--teal" disabled={!!publishing} onClick={() => handlePublish('Active')}>
                      {publishing === 'Active' ? 'Publishing…' : 'Publish'}
                    </button>
                  </div>
                  <div className="ss-pub-divider" />
                  <div className="ss-pub-option">
                    <span className="material-symbols-outlined" style={{ fontSize: 28, color: '#9b9b9b' }}>draft</span>
                    <div className="ss-pub-option-text">
                      <p className="ss-pub-opt-title">Save as draft</p>
                      <p className="ss-pub-opt-sub">Keep your store in preview mode. Only you can see it until you decide to go live.</p>
                    </div>
                    <button className="ss-pub-action-btn ss-pub-action-btn--outline" disabled={!!publishing} onClick={() => handlePublish('Preview')}>
                      {publishing === 'Preview' ? 'Saving…' : 'Save draft'}
                    </button>
                  </div>
                </div>
              </>
            )}
            <div className="ss-footer">
              {!publishedStatus && <button className="sd-btn-secondary" onClick={back}>Back</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── My Store ── */
const SdMyStoreScreen = ({ initialStatus = 'Active' }) => {
  const { token } = useAuth();
  const [subScreen, setSubScreen] = useState('overview');
  const [configLoading, setConfigLoading] = useState(true);
  const [saveError, setSaveError] = useState(null);
  const [slidesSaving, setSlidesSaving] = useState(null);
  const [toggling, setToggling] = useState(false);
  const [storeStatus, setStoreStatus] = useState(initialStatus);
  const [currentTheme, setCurrentTheme] = useState(null);
  const [branding, setBranding] = useState({ primaryColor: '#D4AF37', secondaryColor: '#1A1A1A', fontPair: 'classic' });
  const [info, setInfo] = useState({ storeName: '', description: '', contactEmail: '', contactPhone: '', contactAddress: '', mapEmbedUrl: '', shippingPolicy: '', instagram: '', facebook: '', twitter: '', youtube: '', tiktok: '', whatsApp: '', sizeGuide: '' });
  const [badges, setBadges] = useState(DEFAULT_BADGES.map(b => ({ ...b })));
  const [localSlides, setLocalSlides] = useState([]);
  const [storeSlug, setStoreSlug] = useState(null);

  useEffect(() => {
    if (!token) { setConfigLoading(false); return; }
    Promise.all([authApi.getStoreConfig({ token }), authApi.getHeroSlides({ token })])
      .then(([cfgRes, slidesRes]) => {
        if (cfgRes.success) {
          setStoreStatus(typeof cfgRes.status === 'number' ? (cfgRes.status === 2 ? 'Active' : 'Inactive') : (cfgRes.status || initialStatus));
          setCurrentTheme(cfgRes.themeSlug || null);
          setStoreSlug(cfgRes.storeSlug || null);
          if (cfgRes.primaryColor) setBranding(b => ({ ...b, primaryColor: cfgRes.primaryColor, secondaryColor: cfgRes.secondaryColor || b.secondaryColor, fontPair: cfgRes.fontPair || b.fontPair }));
          setInfo(i => ({ ...i, storeName: cfgRes.storeName || '', description: cfgRes.about || '', contactEmail: cfgRes.contactEmail || '', contactPhone: cfgRes.contactPhone || '', contactAddress: cfgRes.contactAddress || '', mapEmbedUrl: cfgRes.mapEmbedUrl || '', shippingPolicy: cfgRes.shippingPolicy || '', instagram: cfgRes.instagram || '', facebook: cfgRes.facebook || '', twitter: cfgRes.twitter || '', youtube: cfgRes.youTube || '', tiktok: cfgRes.tikTok || '', whatsApp: cfgRes.whatsApp || '', sizeGuide: cfgRes.sizeGuide || '' }));
          if (Array.isArray(cfgRes.badges) && cfgRes.badges.length > 0) {
            setBadges(DEFAULT_BADGES.map(def => { const saved = cfgRes.badges.find(b => b.type === def.type); return saved ? { ...def, ...saved } : { ...def }; }));
          }
        }
        if (slidesRes.success) {
          setLocalSlides((slidesRes.data || []).map(s => ({ id: s.id, title: s.title, subtitle: s.subtitle, imageUrl: s.imageUrl, imagePreview: s.imageUrl || null, imageFile: null, imageError: null, focalX: s.focalPointX ?? 50, focalY: s.focalPointY ?? 50, buttonText: s.buttonText, buttonLink: s.buttonLink, sortOrder: s.sortOrder })));
        }
      })
      .finally(() => setConfigLoading(false));
  }, [token]);

  const handleToggleStatus = async () => {
    setToggling(true);
    const res = await authApi.toggleStoreStatus({ token });
    if (res.success) setStoreStatus(prev => prev === 'Active' ? 'Inactive' : 'Active');
    setToggling(false);
  };

  const handleSaveBranding = async () => {
    setSaveError(null);
    const res = await authApi.updateStoreBranding({ token, primaryColor: branding.primaryColor, secondaryColor: branding.secondaryColor, fontPair: branding.fontPair });
    if (!res.success) { setSaveError(res.error || 'Failed to save branding.'); return; }
    setSubScreen('overview');
  };

  const handleSaveInfo = async () => {
    setSaveError(null);
    const res = await authApi.updateStoreInfo({ token, storeName: info.storeName, about: info.description, contactEmail: info.contactEmail, contactPhone: info.contactPhone, contactAddress: info.contactAddress, mapEmbedUrl: info.mapEmbedUrl, shippingPolicy: info.shippingPolicy, instagram: info.instagram, facebook: info.facebook, twitter: info.twitter, youtube: info.youtube, tiktok: info.tiktok, whatsApp: info.whatsApp, sizeGuide: info.sizeGuide, badges });
    if (!res.success) { setSaveError(res.error || 'Failed to save info.'); return; }
    setSubScreen('overview');
  };

  const addLocalSlide = async () => {
    const sortOrder = localSlides.length + 1;
    const res = await authApi.addHeroSlide({ token, title: '', subtitle: '', imageUrl: '', buttonText: 'Shop now', buttonLink: '/shop', sortOrder });
    if (res.success) setLocalSlides(s => [...s, { id: res.slide?.id, title: '', subtitle: '', imageUrl: '', imagePreview: null, imageFile: null, imageError: null, focalX: 50, focalY: 50, buttonText: 'Shop now', buttonLink: '/shop', sortOrder }]);
  };

  const removeLocalSlide = async (idx) => {
    const slide = localSlides[idx];
    if (slide.id) await authApi.deleteHeroSlide({ token, id: slide.id });
    setLocalSlides(s => s.filter((_, i) => i !== idx));
  };

  const handleSlideDone = async (idx) => {
    const slide = localSlides[idx];
    if (!slide.id) return;
    setSlidesSaving(idx);
    let imageUrl = slide.imageUrl || '';
    if (slide.imageFile) {
      const upRes = await authApi.uploadHeroSlideImage({ token, file: slide.imageFile });
      if (upRes.success) {
        imageUrl = upRes.url;
        setLocalSlides(s => s.map((sl, i) => i === idx ? { ...sl, imageUrl, imageFile: null } : sl));
      }
    }
    await authApi.updateHeroSlide({ token, id: slide.id, title: slide.title, subtitle: slide.subtitle, buttonText: slide.buttonText, buttonLink: slide.buttonLink, imageUrl, sortOrder: slide.sortOrder, focalPointX: slide.focalX, focalPointY: slide.focalY });
    setSlidesSaving(null);
  };

  const updateLocalSlide = (idx, field, val) => setLocalSlides(s => s.map((sl, i) => i === idx ? { ...sl, [field]: val } : sl));
  const isLive = storeStatus === 'Active';

  if (configLoading) return <div className="ms-screen" style={{ justifyContent: 'center', padding: 60, color: '#9aada5' }}>Loading store…</div>;

  return (
    <div className="ms-screen">
      {subScreen === 'overview' && (<>
        <div className="ms-page-header">
          <div><h2 className="ms-page-title">My Store</h2><p className="ms-page-sub">Manage your storefront appearance and settings.</p></div>
          <button className={`ms-btn ${isLive ? 'ms-btn--danger' : 'ms-btn--teal'}`} onClick={handleToggleStatus} disabled={toggling}>
            {toggling ? 'Updating…' : isLive ? 'Take offline' : 'Go live'}
          </button>
        </div>
        <div className={`ms-status-banner ${isLive ? 'ms-status-banner--live' : 'ms-status-banner--preview'}`}>
          <div className={`ms-status-dot ${isLive ? 'ms-status-dot--live' : 'ms-status-dot--preview'}`} />
          <div className="ms-status-text">
            <p className="ms-status-title">{isLive ? 'Store is live' : 'Store is in preview'}</p>
            <p className="ms-status-sub">{isLive ? 'Shoppers can discover and buy from your store.' : 'Only you can see your store right now.'}</p>
          </div>
        </div>
        {storeSlug && (
          <div className="ms-store-url-card">
            <span className="material-symbols-outlined ms-store-url-icon">link</span>
            <div className="ms-store-url-body">
              <p className="ms-store-url-label">Your store URL</p>
              <p className="ms-store-url-value">{storeSlug}.kuluu-store.com</p>
            </div>
            <div className="ms-store-url-actions">
              <button className="ms-url-btn" onClick={() => navigator.clipboard.writeText(`https://${storeSlug}.kuluu-store.com`)}>
                <span className="material-symbols-outlined">content_copy</span>
                Copy
              </button>
              <button className="ms-url-btn" onClick={() => window.open(`http://${storeSlug}.localhost:3000`, '_blank')}>
                <span className="material-symbols-outlined">open_in_new</span>
                Preview
              </button>
            </div>
          </div>
        )}
        <div className="ms-summary-grid">
          {[
            { label: 'Theme',       icon: 'palette',       detail: currentTheme || 'Not set',                                              action: 'change-theme'  },
            { label: 'Branding',    icon: 'brush',         detail: 'Colors & typography',                                                  action: 'edit-branding' },
            { label: 'Hero banner', icon: 'view_carousel', detail: `${localSlides.length} slide${localSlides.length !== 1 ? 's' : ''}`,    action: 'manage-hero'   },
            { label: 'Store info',  icon: 'info',          detail: 'About, contact, FAQs',                                                 action: 'edit-info'     },
          ].map(c => (
            <div key={c.action} className="ms-summary-card">
              <span className="material-symbols-outlined ms-summary-icon">{c.icon}</span>
              <div className="ms-summary-body">
                <p className="ms-summary-label">{c.label}</p>
                <p className="ms-summary-detail">{c.detail}</p>
              </div>
              <button className="ms-summary-link" onClick={() => setSubScreen(c.action)}>Edit →</button>
            </div>
          ))}
        </div>
      </>)}

      {subScreen === 'change-theme' && (<>
        <div className="ms-page-header">
          <div><h2 className="ms-page-title">Change theme</h2><p className="ms-page-sub">Switch your storefront template.</p></div>
          <button className="ms-back-link" onClick={() => setSubScreen('overview')}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span> Back</button>
        </div>
        {STORE_THEMES.map(t => (
          <div key={t.key} className="ms-theme-card">
            <div className="ms-theme-thumb">
              <div className="ss-thumb-layout" style={{ background: '#f1f4f1' }}><div className="ss-tl-bar" /><div className="ss-tl-hero" /><div className="ss-tl-grid"><div /><div /><div /></div></div>
            </div>
            <div className="ms-theme-details">
              <p className="ms-theme-label">Template</p>
              <p className="ms-theme-name">{t.name}</p>
              <span className="ms-theme-cat-tag">{t.category}</span>
              <p className="ms-theme-desc">{t.desc}</p>
              {currentTheme === t.key && <span className="ms-current-badge">Current</span>}
              {currentTheme !== t.key && (
                <button className="ms-switch-btn" onClick={async () => { const res = await authApi.updateStoreTheme({ token, themeSlug: t.key }); if (res.success) { setCurrentTheme(t.key); setSubScreen('overview'); } }}>Apply theme</button>
              )}
            </div>
          </div>
        ))}
      </>)}

      {subScreen === 'edit-branding' && (<>
        <div className="ms-page-header">
          <div><h2 className="ms-page-title">Branding</h2><p className="ms-page-sub">Update colours and typography.</p></div>
          <button className="ms-back-link" onClick={() => { setSubScreen('overview'); setSaveError(null); }}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span> Back</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="ss-field-label">Typography</label>
            <div className="ss-font-options">
              {FONT_PAIR_OPTIONS.map(fp => (
                <button key={fp.key} className={`ss-font-opt ${branding.fontPair === fp.key ? 'ss-font-opt--active' : ''}`} onClick={() => setBranding(b => ({ ...b, fontPair: fp.key }))}>
                  <div><p className="ss-font-opt-label">{fp.heading}</p><p className="ss-font-opt-desc">{fp.body}</p></div>
                  <span className="ss-font-opt-tag">{fp.key}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="ss-field-label">Colours</label>
            <div className="ss-color-rows">
              {[{ key: 'primaryColor', label: 'Primary' }, { key: 'secondaryColor', label: 'Secondary' }].map(c => (
                <div key={c.key} className="ss-color-item">
                  <div className="ss-color-swatch" style={{ background: branding[c.key] }} />
                  <div className="ss-color-text"><span className="ss-color-name">{c.label}</span><span className="ss-color-hex">{branding[c.key]}</span></div>
                  <input type="color" className="ss-color-input" value={branding[c.key]} onChange={e => setBranding(b => ({ ...b, [c.key]: e.target.value }))} />
                </div>
              ))}
            </div>
          </div>
        </div>
        {saveError && <div className="ms-save-error"><span className="material-symbols-outlined" style={{ fontSize: 14 }}>error</span> {saveError}</div>}
        <div className="ms-save-footer">
          <button className="ms-btn ms-btn--outline" onClick={() => { setSubScreen('overview'); setSaveError(null); }}>Cancel</button>
          <button className="ms-btn ms-btn--teal" onClick={handleSaveBranding}>Save changes</button>
        </div>
      </>)}

      {subScreen === 'manage-hero' && (<>
        <div className="ms-page-header">
          <div><h2 className="ms-page-title">Hero banner</h2><p className="ms-page-sub">Edit your storefront hero slides.</p></div>
          <button className="ms-back-link" onClick={() => setSubScreen('overview')}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span> Back</button>
        </div>
        {localSlides.length === 0 && (
          <div className="ms-empty-state">
            <span className="material-symbols-outlined ms-empty-icon">view_carousel</span>
            <p className="ms-empty-title">No slides yet</p>
            <p className="ms-empty-sub">Add your first hero slide to make your store stand out.</p>
          </div>
        )}
        {localSlides.map((sl, idx) => (
          <div key={idx} className="ms-slide-card">
            <div className="ms-slide-card-head">
              <span className="ms-slide-num">Slide {idx + 1}</span>
              <button className="ms-slide-del" onClick={() => removeLocalSlide(idx)} title="Delete slide">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
              </button>
            </div>
            <div className="ms-slide-body">
              <label htmlFor={`ms-slide-img-${idx}`} className="ms-slide-img-zone">
                {sl.imagePreview
                  ? <img src={sl.imagePreview} className="ms-slide-img-preview" alt="" />
                  : <div className="ms-slide-img-ph">
                      <span className="material-symbols-outlined">add_photo_alternate</span>
                      <span>Click to add image</span>
                    </div>
                }
                <input id={`ms-slide-img-${idx}`} type="file" accept="image/*" style={{ display: 'none' }}
                  onChange={e => {
                    const f = e.target.files[0];
                    if (!f) return;
                    const objectUrl = URL.createObjectURL(f);
                    const img = new window.Image();
                    img.onload = () => {
                      if (img.naturalWidth < 1200 || img.naturalHeight < 800) {
                        URL.revokeObjectURL(objectUrl);
                        setLocalSlides(s => s.map((sl2, i) => i === idx ? { ...sl2, imageFile: null, imageError: `Too small — ${img.naturalWidth}×${img.naturalHeight}px. Minimum 1200×800px required.` } : sl2));
                      } else {
                        setLocalSlides(s => s.map((sl2, i) => i === idx ? { ...sl2, imageFile: f, imagePreview: objectUrl, imageError: null } : sl2));
                      }
                    };
                    img.src = objectUrl;
                  }}
                />
              </label>
              <div className="ms-slide-fields">
                <input className="sd-input" placeholder="Headline" value={sl.title} onChange={e => updateLocalSlide(idx, 'title', e.target.value)} />
                <input className="sd-input" placeholder="Sub-headline" value={sl.subtitle} onChange={e => updateLocalSlide(idx, 'subtitle', e.target.value)} />
                <input className="sd-input" placeholder="Button text" value={sl.buttonText} onChange={e => updateLocalSlide(idx, 'buttonText', e.target.value)} />
                <input className="sd-input" placeholder="Button link e.g. /shop" value={sl.buttonLink} onChange={e => updateLocalSlide(idx, 'buttonLink', e.target.value)} />
              </div>
            </div>
            {sl.imageError && <p className="ms-slide-img-error"><span className="material-symbols-outlined" style={{ fontSize: 13 }}>error</span> {sl.imageError}</p>}
            {sl.imageFile && <p className="ms-slide-img-pending"><span className="material-symbols-outlined" style={{ fontSize: 13 }}>upload</span> Image ready to upload — click Save slide</p>}
            <div className="ms-slide-card-footer">
              <button className="ms-btn ms-btn--sm ms-btn--teal" disabled={slidesSaving === idx} onClick={() => handleSlideDone(idx)}>
                {slidesSaving === idx ? 'Saving…' : 'Save slide'}
              </button>
            </div>
          </div>
        ))}
        {localSlides.length < 5 && (
          <button className="ms-btn ms-btn--outline" style={{ alignSelf: 'flex-start', marginTop: 8 }} onClick={addLocalSlide}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add slide
          </button>
        )}
      </>)}

      {subScreen === 'edit-info' && (<>
        <div className="ms-page-header">
          <div><h2 className="ms-page-title">Store information</h2><p className="ms-page-sub">Update your store details and contact info.</p></div>
          <button className="ms-back-link" onClick={() => { setSubScreen('overview'); setSaveError(null); }}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span> Back</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="ss-field-label">Store name <span style={{ color: '#b91c1c' }}>*</span></label>
            <input className="sd-input" placeholder="e.g. Eunike Fashion House" value={info.storeName} onChange={e => setInfo(i => ({ ...i, storeName: e.target.value }))} />
            <p className="ss-field-hint">Changing this updates your store URL slug.</p>
          </div>
          <div><label className="ss-field-label">About your store</label><textarea className="sd-input" rows={3} style={{ height: 'auto', paddingTop: 10 }} value={info.description} onChange={e => setInfo(i => ({ ...i, description: e.target.value }))} placeholder="Describe your brand…" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label className="ss-field-label">Contact email</label><input className="sd-input" type="email" value={info.contactEmail} onChange={e => setInfo(i => ({ ...i, contactEmail: e.target.value }))} /></div>
            <div><label className="ss-field-label">Contact phone</label><input className="sd-input" value={info.contactPhone} onChange={e => setInfo(i => ({ ...i, contactPhone: e.target.value }))} /></div>
          </div>
          <div><label className="ss-field-label">Store location</label><input className="sd-input" placeholder="e.g. Westlands, Nairobi" value={info.contactAddress} onChange={e => setInfo(i => ({ ...i, contactAddress: e.target.value }))} /></div>
          <div><label className="ss-field-label">Google Maps embed URL <span style={{ fontWeight: 400, color: '#6b6b6b' }}>(optional)</span></label><input className="sd-input" placeholder="https://maps.google.com/maps?q=..." value={info.mapEmbedUrl} onChange={e => setInfo(i => ({ ...i, mapEmbedUrl: e.target.value }))} /></div>
          <div><label className="ss-field-label">Shipping policy</label><textarea className="sd-input" rows={2} style={{ height: 'auto', paddingTop: 10 }} value={info.shippingPolicy} onChange={e => setInfo(i => ({ ...i, shippingPolicy: e.target.value }))} /></div>
          <div>
            <label className="ss-field-label">Social links <span style={{ fontWeight: 400, color: '#6b6b6b' }}>(optional)</span></label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              <input className="sd-input" placeholder="WhatsApp — +254 712 345 678" value={info.whatsApp} onChange={e => setInfo(i => ({ ...i, whatsApp: e.target.value }))} />
              <input className="sd-input" placeholder="Instagram — https://instagram.com/yourstore" value={info.instagram} onChange={e => setInfo(i => ({ ...i, instagram: e.target.value }))} />
              <input className="sd-input" placeholder="Facebook — https://facebook.com/yourstore" value={info.facebook} onChange={e => setInfo(i => ({ ...i, facebook: e.target.value }))} />
              <input className="sd-input" placeholder="TikTok — https://tiktok.com/@yourstore" value={info.tiktok} onChange={e => setInfo(i => ({ ...i, tiktok: e.target.value }))} />
              <input className="sd-input" placeholder="Twitter / X — https://twitter.com/yourstore" value={info.twitter} onChange={e => setInfo(i => ({ ...i, twitter: e.target.value }))} />
              <input className="sd-input" placeholder="YouTube — https://youtube.com/@yourstore" value={info.youtube} onChange={e => setInfo(i => ({ ...i, youtube: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="ss-field-label">Size guide <span style={{ fontWeight: 400, color: '#6b6b6b' }}>(optional — fashion sellers only)</span></label>
            <textarea className="sd-input" rows={3} style={{ height: 'auto', paddingTop: 10 }} placeholder={"S = Bust 34\", Waist 28\"\nM = Bust 36\", Waist 30\"\nL = Bust 38\", Waist 32\""} value={info.sizeGuide} onChange={e => setInfo(i => ({ ...i, sizeGuide: e.target.value }))} />
          </div>
          <div>
            <label className="ss-field-label">Trust badges <span style={{ fontWeight: 400, color: '#6b6b6b' }}>(shown on your storefront)</span></label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
              {badges.map((badge, idx) => (
                <div key={badge.type} className="ss-badge-row">
                  <div className={`sd-toggle ${badge.enabled ? 'sd-toggle-on' : ''}`} onClick={() => setBadges(b => b.map((x, i) => i === idx ? { ...x, enabled: !x.enabled } : x))}><div className="sd-toggle-knob" /></div>
                  <span className="material-symbols-outlined ss-badge-icon">{BADGE_META[badge.type].icon}</span>
                  <span className="ss-badge-label">{BADGE_META[badge.type].label}</span>
                  <input
                    className="sd-input ss-badge-subtitle"
                    placeholder="Subtitle shown to shoppers"
                    value={badge.subtitle}
                    disabled={!badge.enabled}
                    onChange={e => setBadges(b => b.map((x, i) => i === idx ? { ...x, subtitle: e.target.value } : x))}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        {saveError && <div className="ms-save-error"><span className="material-symbols-outlined" style={{ fontSize: 14 }}>error</span> {saveError}</div>}
        <div className="ms-save-footer">
          <button className="ms-btn ms-btn--outline" onClick={() => { setSubScreen('overview'); setSaveError(null); }}>Cancel</button>
          <button className="ms-btn ms-btn--teal" onClick={handleSaveInfo}>Save changes</button>
        </div>
      </>)}
    </div>
  );
};

/* ── Seller dashboard shell ── */
const SellerDashboard = ({ user, logout }) => {
  const { token } = useAuth();
  const [activeNav, setActiveNav] = useState('dashboard');
  const [sellerProfile, setSellerProfile] = useState(null);
  const [storeReady, setStoreReady] = useState(false);
  const [completedStatus, setCompletedStatus] = useState(null);

  useEffect(() => {
    authApi.getSellerProfile({ token }).then(res => { if (res.success) setSellerProfile(res); });
    authApi.getStoreConfig({ token }).then(res => {
      if (res.success && res.setupStep >= 5) {
        setStoreReady(true);
        setCompletedStatus(res.status === 2 ? 'Active' : 'Inactive');
      }
    });
  }, [token]);

  const mainNavItems = [
    { key: 'dashboard', icon: 'dashboard',    label: 'Dashboard'  },
    { key: 'products',  icon: 'apparel',       label: 'Products'   },
    { key: 'inventory', icon: 'inventory_2',   label: 'Inventory'  },
    { key: 'orders',    icon: 'shopping_cart', label: 'Orders'     },
    { key: 'books',     icon: 'menu_book',     label: 'Books'      },
    { key: 'reports',   icon: 'bar_chart',     label: 'Reports'    },
  ];

  const pageTitle = { dashboard: 'Dashboard', products: 'Products', inventory: 'Inventory', orders: 'Orders', books: 'Books', reports: 'Reports', profile: 'Profile & settings', 'store-setup': 'Set up your shop', 'my-store': 'My Store' }[activeNav];

  const renderScreen = () => {
    if (activeNav === 'dashboard')   return <SdDashboardScreen />;
    if (activeNav === 'products')    return <SdProductsScreen />;
    if (activeNav === 'inventory')   return <SdInventoryScreen />;
    if (activeNav === 'orders')      return <SdOrdersScreen />;
    if (activeNav === 'books')       return <SdBooksScreen />;
    if (activeNav === 'reports')     return <SdReportsScreen />;
    if (activeNav === 'profile')     return <SdProfileScreen onProfileLoaded={setSellerProfile} />;
    if (activeNav === 'store-setup') return <SdStoreSetupScreen onComplete={(status) => { setCompletedStatus(status); setStoreReady(true); setActiveNav('my-store'); }} />;
    if (activeNav === 'my-store')    return <SdMyStoreScreen initialStatus={completedStatus || 'Active'} />;
    return null;
  };

  return (
    <div className="sd-shell">
      {/* Sidebar */}
      <aside className="sd-sidebar">
        <div className="sd-sidebar-brand">
          <div className="sd-brand-avatar">{sellerProfile?.storeName?.[0]?.toUpperCase() || (user || 'S')[0].toUpperCase()}</div>
          <div className="sd-brand-text">
            <p className="sd-brand-name">{sellerProfile?.storeName || 'My Store'}</p>
            <p className="sd-brand-sub">Fashion Store</p>
          </div>
        </div>

        <nav className="sd-nav">
          {mainNavItems.map(item => (
            <button
              key={item.key}
              className={`sd-nav-item ${activeNav === item.key ? 'sd-nav-active' : ''}`}
              onClick={() => setActiveNav(item.key)}
            >
              <span className="material-symbols-outlined sd-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
          {storeReady && (
            <button
              className={`sd-nav-item ${activeNav === 'my-store' ? 'sd-nav-active' : ''}`}
              onClick={() => setActiveNav('my-store')}
            >
              <span className="material-symbols-outlined sd-nav-icon">storefront</span>
              <span>My Store</span>
            </button>
          )}
        </nav>

        <div className="sd-sidebar-bottom">
          {!storeReady && (
            <button
              className="sd-shop-cta"
              style={{ cursor: 'pointer', opacity: 1, width: '100%', background: 'none', border: '1.5px dashed #0f6e56', textAlign: 'left' }}
              onClick={() => setActiveNav('store-setup')}
            >
              <span className="material-symbols-outlined sd-cta-lock" style={{ color: '#0f6e56' }}>storefront</span>
              <div>
                <p className="sd-cta-title" style={{ color: '#005440' }}>Set up your shop</p>
                <p className="sd-cta-sub">Unlock your online storefront</p>
              </div>
            </button>
          )}
        </div>
      </aside>

      {/* Main area */}
      <div className="sd-main-wrap">
        {/* Header */}
        <header className="sd-header">
          <h2 className="sd-header-title">{pageTitle}</h2>
          <div className="sd-header-right">
            <button className="sd-bell">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button
              className="sd-header-user"
              onClick={() => setActiveNav('profile')}
              title="Profile & settings"
            >
              <div className={`sd-header-avatar ${activeNav === 'profile' ? 'sd-header-avatar-active' : ''}`}>
                {sellerProfile?.storeName?.[0]?.toUpperCase() || (user || 'S')[0].toUpperCase()}
              </div>
            </button>
            <button className="sd-signout" onClick={() => logout()}>
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="sd-content">
          {renderScreen()}
        </main>
      </div>
    </div>
  );
};

const SimpleDashboard = ({ roleKey, user, logout }) => {
  const config = sidebarConfig[roleKey] || sidebarConfig.customer;
  const [activeNav, setActiveNav] = useState(config.nav[0]?.key);

  return (
    <div className="db-simple-shell">
      <aside className="db-simple-sidebar">
        <div className="db-sidebar-header">
          <h2 className="db-sidebar-title">{config.label}</h2>
          <p className="db-sidebar-sub">{config.subtitle}</p>
        </div>
        <nav className="db-sidebar-nav">
          {config.nav.map(item => (
            <button
              key={item.key}
              className={`db-sidebar-btn ${activeNav === item.key ? 'active' : ''}`}
              onClick={() => setActiveNav(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <button className="db-sidebar-btn db-logout" onClick={() => { logout(); navigate('/'); }}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </aside>

      <main className="db-simple-main">
        <header className="db-page-header">
          <div>
            <h1 className="db-page-title">Good morning, {user || 'there'}</h1>
            <p className="db-page-sub">Here&apos;s what&apos;s happening in your {roleKey} account.</p>
          </div>
        </header>

        <div className="db-stats-grid db-stats-3">
          <div className="db-stat-card">
            <p className="db-stat-label">Total {roleKey === 'customer' ? 'Spent' : 'Revenue'}</p>
            <p className="db-stat-value">KES 450,000</p>
          </div>
          <div className="db-stat-card">
            <p className="db-stat-label">{roleKey === 'customer' ? 'Total Orders' : 'Active Listings'}</p>
            <p className="db-stat-value">12</p>
          </div>
          <div className="db-stat-card">
            <p className="db-stat-label">Saved Items</p>
            <p className="db-stat-value">24</p>
          </div>
        </div>

        <div className="db-activity-panel">
          <div className="db-panel-header">
            <h2 className="db-panel-title">Recent Activity</h2>
          </div>
          <div className="db-empty-state">
            <BarChart2 size={32} />
            <p>No new updates in the last 24 hours.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

/* ── Root export ── */
const Dashboard = () => {
  const { role: jwtRole, user, logout } = useAuth();

  const roleKey = jwtRole === 'User' ? 'customer' : (jwtRole?.toLowerCase() || 'customer');

  if (roleKey === 'admin') return <AdminDashboard logout={logout} />;
  if (roleKey === 'owner' || roleKey === 'seller') return <SellerDashboard user={user} logout={logout} />;
  return <SimpleDashboard roleKey={roleKey} user={user} logout={logout} />;
};

export default Dashboard;
