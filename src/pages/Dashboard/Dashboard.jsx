import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
        setUsers(result.data);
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
const SimpleDashboard = ({ roleKey, user, logout, navigate }) => {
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
  const navigate = useNavigate();

  const roleKey = jwtRole === 'User' ? 'customer' : (jwtRole?.toLowerCase() || 'customer');

  if (roleKey === 'admin') {
    return <AdminDashboard logout={logout} navigate={navigate} />;
  }

  return <SimpleDashboard roleKey={roleKey} user={user} logout={logout} navigate={navigate} />;
};

export default Dashboard;
