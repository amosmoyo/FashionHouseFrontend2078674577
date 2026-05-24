import { useState } from 'react';
import '../AdminDashboard.css';
import './screens.css';

const STATS = [
  { label: 'Total Sellers',         value: '24',      delta: '+3 this month',        up: true  },
  { label: 'Total Products',        value: '847',     delta: 'Stable inventory',     up: null  },
  { label: 'Total Orders',          value: '1,284',   delta: '+142 since yesterday', up: true  },
  { label: 'Registered Customers',  value: '3,847',   delta: '+128 this month',      up: true  },
  { label: 'Active Stores',         value: '18',      delta: 'of 24 total sellers',  up: null  },
  { label: 'Gross Revenue',         value: 'KES 1.42M', delta: 'Record high',        up: true, accent: true },
];

const ACTIVITY = [
  { icon: 'person_add',   color: 'olive',  title: 'New Seller Registration',  time: '2m ago',  body: '"Savanna Silk Atelier" completed onboarding.' },
  { icon: 'warning',      color: 'amber',  title: 'Password Reset Request',   time: '14m ago', body: 'Seller "jane_ops" requested a reset link from Nairobi.' },
  { icon: 'report',       color: 'red',    title: 'Temp Password Expired',    time: '1h ago',  body: '"Urban Street Wear" credentials expired. Access locked.' },
  { icon: 'check_circle', color: 'teal',   title: 'System Update',            time: '3h ago',  body: 'Payment gateway API v4.2 patched and deployed.' },
];

const PULSE = [
  { label: 'Order Completion',  value: '98.2%', pct: 98  },
  { label: 'Support Time',      value: '1.2h',  pct: 15, note: 'Goal: < 2.0h' },
  { label: 'Active Sessions',   value: '4.2K',  pct: 72  },
];

const CHART_MONTHS = [
  { m: 'JAN', cust: 45, sell: 25 },
  { m: 'FEB', cust: 55, sell: 30 },
  { m: 'MAR', cust: 75, sell: 40 },
  { m: 'APR', cust: 60, sell: 35 },
  { m: 'MAY', cust: 85, sell: 50 },
  { m: 'JUN', cust: 95, sell: 65 },
];

const iconBg = {
  olive: { bg: '#f5e395', color: '#685c1c' },
  amber: { bg: '#ffdada', color: '#aa3243' },
  red:   { bg: '#ffdad6', color: '#ba1a1a' },
  teal:  { bg: '#d6e3ff', color: '#3d5c8e' },
};

export default function AdminDashboardScreen({ onNavigate }) {
  const [chartPeriod, setChartPeriod] = useState('monthly');

  return (
    <div>
      {/* Header */}
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Overview</h1>
          <p>Platform-wide metrics and marketplace performance.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="ad-btn ad-btn--outline">
            <span className="material-symbols-outlined">download</span>
            Export Report
          </button>
          <button className="ad-btn ad-btn--primary" onClick={() => onNavigate('create-user')}>
            <span className="material-symbols-outlined">add</span>
            Add Seller
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="ads-stats-grid">
        {STATS.map(s => (
          <div key={s.label} className={`ad-stat-card ${s.accent ? 'ads-stat--accent' : ''}`}>
            <p className="ad-stat-label">{s.label}</p>
            <p className="ad-stat-value" style={s.accent ? { color: '#fff' } : {}}>{s.value}</p>
            <p className="ad-stat-delta" style={s.accent ? { color: 'rgba(255,255,255,0.8)' } : s.up === null ? { color: 'var(--ad-on-muted)', fontWeight: 400 } : {}}>
              {s.up !== null && <span>{s.up ? '↑' : '↓'} </span>}{s.delta}
            </p>
          </div>
        ))}
      </div>

      {/* Chart + Pulse */}
      <div className="ads-center-grid">
        {/* Bar chart */}
        <div className="ad-card ads-chart-card">
          <div className="ads-chart-header">
            <p className="ad-stat-label" style={{ margin: 0 }}>Active Sellers vs Customers</p>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className={`ads-period-btn ${chartPeriod === 'monthly' ? 'ads-period-btn--active' : ''}`} onClick={() => setChartPeriod('monthly')}>Monthly</button>
              <button className={`ads-period-btn ${chartPeriod === 'weekly'  ? 'ads-period-btn--active' : ''}`} onClick={() => setChartPeriod('weekly')}>Weekly</button>
            </div>
          </div>
          <div className="ads-chart-bars">
            {CHART_MONTHS.map(d => (
              <div key={d.m} className="ads-bar-col">
                <div className="ads-bar-stack">
                  <div className="ads-bar-seg ads-bar-seg--cust" style={{ height: `${d.cust}%` }} />
                  <div className="ads-bar-seg ads-bar-seg--sell" style={{ height: `${d.sell}%` }} />
                </div>
                <span className="ads-bar-label">{d.m}</span>
              </div>
            ))}
          </div>
          <div className="ads-legend">
            <span className="ads-legend-dot ads-legend-dot--sell" /> <span>Sellers</span>
            <span className="ads-legend-dot ads-legend-dot--cust" /> <span>Customers</span>
          </div>
        </div>

        {/* Pulse */}
        <div className="ad-card ads-pulse-card">
          <p className="ad-stat-label" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>bolt</span>
            Marketplace Pulse
          </p>
          <div className="ads-pulse-list">
            {PULSE.map(p => (
              <div key={p.label} className="ads-pulse-item">
                <div className="ads-pulse-row">
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{p.label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--ad-primary)', fontSize: 14 }}>{p.value}</span>
                </div>
                <div className="ad-progress-track">
                  <div className="ad-progress-fill" style={{ width: `${p.pct}%` }} />
                </div>
                {p.note && <p style={{ fontSize: 10, color: 'var(--ad-on-muted)', marginTop: 4, fontStyle: 'italic' }}>{p.note}</p>}
              </div>
            ))}
          </div>
          <div className="ads-pulse-note">
            System monitoring <strong>Optimal</strong>. No critical bottlenecks detected.
          </div>
        </div>
      </div>

      {/* Activity feed */}
      <div className="ad-card" style={{ marginTop: 28 }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--ad-outline-var)' }}>
          <p className="ad-stat-label" style={{ margin: 0 }}>Recent Activity</p>
        </div>
        {ACTIVITY.map((a, i) => {
          const { bg, color } = iconBg[a.color];
          return (
            <div key={i} className="ads-feed-item" style={{ borderBottom: i < ACTIVITY.length - 1 ? '1px solid #f0efea' : 'none' }}>
              <div className="ads-feed-icon" style={{ background: bg }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20, color }}>{a.icon}</span>
              </div>
              <div className="ads-feed-body">
                <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{a.title}</p>
                <p style={{ fontSize: 12, color: 'var(--ad-on-muted)', lineHeight: 1.5 }}>{a.body}</p>
              </div>
              <span className="ads-feed-time">{a.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
