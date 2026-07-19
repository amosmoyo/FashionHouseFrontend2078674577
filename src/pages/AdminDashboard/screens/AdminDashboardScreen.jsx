import { useState, useEffect } from 'react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';

function fmtRevenue(n) {
  if (!n && n !== 0) return '—';
  if (n >= 1_000_000) return `KES ${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `KES ${(n / 1_000).toFixed(1)}K`;
  return `KES ${n.toLocaleString()}`;
}

const EVENT_STYLE = {
  Login:         { icon: 'login',        color: 'teal'  },
  Registration:  { icon: 'person_add',   color: 'olive' },
  PasswordReset: { icon: 'lock_reset',   color: 'amber' },
  Suspicious:    { icon: 'warning',      color: 'amber' },
  Locked:        { icon: 'report',       color: 'red'   },
};



const iconBg = {
  olive: { bg: '#f5e395', color: '#685c1c' },
  amber: { bg: '#ffdada', color: '#aa3243' },
  red:   { bg: '#ffdad6', color: '#ba1a1a' },
  teal:  { bg: '#d6e3ff', color: '#3d5c8e' },
};

export default function AdminDashboardScreen({ token, onNavigate }) {
  const [chartPeriod, setChartPeriod] = useState('monthly');
  const [metrics, setMetrics] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [onlineCount, setOnlineCount] = useState(null);

  useEffect(() => {
    if (!token) return;
    authApi.getDashboard({ token })
      .then(r => {
        if (r.success) {
          setMetrics(r);
          setActivity(r.recentActivity || []);
        }
      })
      .finally(() => setLoading(false));
    authApi.getOnlineCount({ token })
      .then(r => { if (r.success) setOnlineCount(r); });
  }, [token]);

  useEffect(() => {
    if (!token) return;
    setChartLoading(true);
    Promise.all([
      authApi.getActiveSellerStats({ period: chartPeriod, token }),
      authApi.getActiveCustomerStats({ period: chartPeriod, token }),
    ]).then(([sellRes, custRes]) => {
      const sellData = sellRes.data || [];
      const custData = custRes.data || [];
      const maxCount = Math.max(1, ...sellData.map(d => d.count), ...custData.map(d => d.count));
      setChartData(sellData.map((s, i) => ({
        m: s.label.toUpperCase().slice(0, 3),
        sell: Math.round((s.count / maxCount) * 100),
        cust: Math.round(((custData[i]?.count || 0) / maxCount) * 100),
        sellCount: s.count,
        custCount: custData[i]?.count || 0,
      })));
    }).finally(() => setChartLoading(false));
  }, [token, chartPeriod]);

  const stats = [
    { label: 'Total Sellers',        value: loading ? '…' : (metrics?.totalSellers       ?? '—'), delta: null, accent: false },
    { label: 'Total Products',       value: loading ? '…' : (metrics?.totalProducts      ?? '—'), delta: null, accent: false },
    { label: 'Total Orders',         value: loading ? '…' : (metrics?.totalOrders        ?? '—'), delta: null, accent: false },
    { label: 'Registered Customers', value: loading ? '…' : (metrics?.registeredCustomers ?? '—'), delta: null, accent: false },
    { label: 'Active Stores',        value: loading ? '…' : (metrics?.storesSetUp        ?? '—'), delta: metrics ? `of ${metrics.totalSellers} total sellers` : null, accent: false },
    { label: 'Gross Revenue',        value: loading ? '…' : fmtRevenue(metrics?.grossRevenue), delta: null, accent: true },
  ];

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
            Create User
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="ads-stats-grid">
        {stats.map(s => (
          <div key={s.label} className={`ad-stat-card ${s.accent ? 'ads-stat--accent' : ''}`}>
            <p className="ad-stat-label">{s.label}</p>
            <p className="ad-stat-value" style={s.accent ? { color: '#fff' } : {}}>{s.value}</p>
            {s.delta && (
              <p className="ad-stat-delta" style={s.accent ? { color: 'rgba(255,255,255,0.8)' } : { color: 'var(--ad-on-muted)', fontWeight: 400 }}>
                {s.delta}
              </p>
            )}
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
            {chartLoading
              ? <div style={{ width: '100%', textAlign: 'center', color: 'var(--ad-on-muted)', fontSize: 13 }}>Loading…</div>
              : chartData.map(d => (
                <div key={d.m} className="ads-bar-col" title={`Sellers: ${d.sellCount} | Customers: ${d.custCount}`}>
                  <div className="ads-bar-stack">
                    <div className="ads-bar-seg ads-bar-seg--cust" style={{ height: `${Math.max(d.cust, d.cust > 0 ? 4 : 0)}%` }} />
                    <div className="ads-bar-seg ads-bar-seg--sell" style={{ height: `${Math.max(d.sell, d.sell > 0 ? 4 : 0)}%` }} />
                  </div>
                  <span className="ads-bar-label">{d.m}</span>
                </div>
              ))
            }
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
            {[
              { label: 'Order Completion', value: '98.2%', pct: 98, note: null },
              { label: 'Support Time',     value: '1.2h',  pct: 15, note: 'Goal: < 2.0h' },
              {
                label: 'Active Sessions',
                value: onlineCount ? `${onlineCount.sellers + onlineCount.customers}` : '…',
                pct: onlineCount ? Math.min(100, Math.round(((onlineCount.sellers + onlineCount.customers) / Math.max(1, metrics?.totalSellers || 10)) * 100)) : 0,
                note: onlineCount ? `${onlineCount.sellers} seller${onlineCount.sellers !== 1 ? 's' : ''}, ${onlineCount.customers} customer${onlineCount.customers !== 1 ? 's' : ''} online` : null,
              },
            ].map(p => (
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
        {!loading && activity.length === 0 && (
          <div style={{ padding: '32px 24px', textAlign: 'center', color: 'var(--ad-on-muted)', fontStyle: 'italic', fontSize: 13 }}>
            No recent activity.
          </div>
        )}
        {activity.map((a, i) => {
          const style = EVENT_STYLE[a.eventType] || { icon: 'info', color: 'teal' };
          const { bg, color } = iconBg[style.color];
          return (
            <div key={i} className="ads-feed-item" style={{ borderBottom: i < activity.length - 1 ? '1px solid #f0efea' : 'none' }}>
              <div className="ads-feed-icon" style={{ background: bg }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20, color }}>{style.icon}</span>
              </div>
              <div className="ads-feed-body">
                <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{a.title}</p>
                <p style={{ fontSize: 12, color: 'var(--ad-on-muted)', lineHeight: 1.5 }}>{a.description}</p>
              </div>
              <span className="ads-feed-time">{a.timeAgo}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
