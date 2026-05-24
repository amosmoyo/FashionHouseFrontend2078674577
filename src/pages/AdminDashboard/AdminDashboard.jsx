import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api';
import AdminDashboardScreen   from './screens/AdminDashboardScreen';
import CreateUserScreen       from './screens/CreateUserScreen';
import ManageUsersScreen      from './screens/ManageUsersScreen';
import ResetRequestsScreen    from './screens/ResetRequestsScreen';
import ResetPasswordScreen    from './screens/ResetPasswordScreen';
import UserLogsScreen         from './screens/UserLogsScreen';
import ThemesScreen           from './screens/ThemesScreen';
import DisputesScreen         from './screens/DisputesScreen';
import TransactionsScreen     from './screens/TransactionsScreen';
import CategoriesScreen       from './screens/CategoriesScreen';
import SettingsScreen         from './screens/SettingsScreen';
import './AdminDashboard.css';

const NAV = [
  {
    key: 'dashboard',
    icon: 'dashboard',
    label: 'Dashboard',
  },
  {
    key: 'users',
    icon: 'group',
    label: 'Users',
    children: [
      { key: 'create-user',      icon: 'person_add',      label: 'Create User' },
      { key: 'manage-users',     icon: 'manage_accounts', label: 'Manage Users' },
      { key: 'reset-password',   icon: 'key',             label: 'Reset Password' },
      { key: 'reset-requests',   icon: 'lock_reset',      label: 'Reset Requests' },
    ],
  },
  { key: 'user-logs',     icon: 'history_edu', label: 'User Logs' },
  { key: 'themes',        icon: 'palette',     label: 'Themes' },
  { key: 'disputes',      icon: 'gavel',       label: 'Disputes' },
  { key: 'transactions',  icon: 'receipt_long',label: 'Transactions' },
  { key: 'categories',    icon: 'category',    label: 'Categories' },
  { key: 'settings',      icon: 'settings',    label: 'Settings' },
];

const SCREEN_MAP = {
  'dashboard':      AdminDashboardScreen,
  'create-user':    CreateUserScreen,
  'manage-users':   ManageUsersScreen,
  'reset-password': ResetPasswordScreen,
  'reset-requests': ResetRequestsScreen,
  'user-logs':      UserLogsScreen,
  'themes':         ThemesScreen,
  'disputes':       DisputesScreen,
  'transactions':   TransactionsScreen,
  'categories':     CategoriesScreen,
  'settings':       SettingsScreen,
};

export default function AdminDashboard() {
  const { logout, token } = useAuth();
  const navigate = useNavigate();
  const [activeKey, setActiveKey]     = useState('dashboard');
  const [usersOpen, setUsersOpen]     = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userKeys = new Set(['create-user', 'manage-users', 'reset-password', 'reset-requests']);

  const handleNav = (key) => {
    if (key === 'users') { setUsersOpen(v => !v); return; }
    setActiveKey(key);
    if (userKeys.has(key)) setUsersOpen(true);
    setSidebarOpen(false);
  };

  const handleLogout = () => logout('admin');

  const ActiveScreen = SCREEN_MAP[activeKey] || AdminDashboardScreen;

  const isUserChild = userKeys.has(activeKey);

  return (
    <div className="ad-root">
      {/* ── Topbar ── */}
      <header className="ad-topbar">
        <div className="ad-topbar-left">
          <button className="ad-hamburger" onClick={() => setSidebarOpen(v => !v)} aria-label="Menu">
            <span className="material-symbols-outlined">menu</span>
          </button>
          <span className="ad-brand">Kuluu</span>
          <div className="ad-search-wrap">
            <span className="material-symbols-outlined ad-search-icon">search</span>
            <input className="ad-search" placeholder="Search…" type="text" />
          </div>
        </div>
        <div className="ad-topbar-right">
          <button className="ad-icon-btn" aria-label="Notifications">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button className="ad-icon-btn" aria-label="Account">
            <span className="material-symbols-outlined">account_circle</span>
          </button>
        </div>
      </header>

      {/* ── Sidebar overlay (mobile) ── */}
      {sidebarOpen && <div className="ad-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* ── Sidebar ── */}
      <aside className={`ad-sidebar ${sidebarOpen ? 'ad-sidebar--open' : ''}`}>
        <div className="ad-sidebar-head">
          <p className="ad-sidebar-eyebrow">SYSTEM OVERSIGHT — 7 MODULES</p>
          <h2 className="ad-sidebar-title">Admin Control</h2>
        </div>

        <nav className="ad-nav">
          {NAV.map(item => {
            if (item.children) {
              const parentActive = isUserChild;
              return (
                <div key={item.key}>
                  <button
                    className={`ad-nav-item ${parentActive ? 'ad-nav-item--parent-active' : ''}`}
                    onClick={() => handleNav(item.key)}
                  >
                    <span className="material-symbols-outlined ad-nav-icon">{item.icon}</span>
                    <span className="ad-nav-label">{item.label}</span>
                    <span className="material-symbols-outlined ad-nav-chevron">
                      {usersOpen ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                  {usersOpen && (
                    <div className="ad-nav-children">
                      {item.children.map(child => (
                        <button
                          key={child.key}
                          className={`ad-nav-child ${activeKey === child.key ? 'ad-nav-child--active' : ''}`}
                          onClick={() => handleNav(child.key)}
                        >
                          <span className="material-symbols-outlined ad-nav-icon">{child.icon}</span>
                          <span className="ad-nav-label">{child.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <button
                key={item.key}
                className={`ad-nav-item ${activeKey === item.key ? 'ad-nav-item--active' : ''}`}
                onClick={() => handleNav(item.key)}
              >
                <span className="material-symbols-outlined ad-nav-icon">{item.icon}</span>
                <span className="ad-nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="ad-sidebar-foot">
          <div className="ad-system-health">
            <span className="material-symbols-outlined">monitor_heart</span>
            SYSTEM HEALTH
          </div>
          <button className="ad-signout" onClick={handleLogout}>
            <span className="material-symbols-outlined">logout</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="ad-main">
        <ActiveScreen token={token} onNavigate={handleNav} />
      </main>
    </div>
  );
}
