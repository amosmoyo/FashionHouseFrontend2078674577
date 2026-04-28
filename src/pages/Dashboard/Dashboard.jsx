import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, Users, Settings, LogOut,
  Package, CreditCard, TrendingUp, Bell, Search, User,
  UserPlus, AlertTriangle, CheckCircle, BarChart2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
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

/* ── Admin dashboard layout ── */
const AdminDashboard = ({ logout, navigate }) => {
  const [activeNav, setActiveNav] = useState('dashboard');
  const config = sidebarConfig.admin;

  return (
    <div className="db-admin-shell">

      {/* Top navbar */}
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

      {/* Sidebar */}
      <aside className="db-sidebar">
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

      {/* Main canvas */}
      <main className="db-main">

        {/* Page header */}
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

        {/* Stats bento grid */}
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

        {/* Lower section */}
        <div className="db-lower-grid">

          {/* Activity feed */}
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

          {/* Right sidebar panels */}
          <div className="db-right-panels">

            {/* Marketplace pulse */}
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

            {/* Editorial card */}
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

        {/* Footer */}
        <footer className="db-footer">
          <span>Kuluu Fashion © 2024</span>
          <div className="db-footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Documentation</a>
            <a href="#">Security</a>
          </div>
        </footer>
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
