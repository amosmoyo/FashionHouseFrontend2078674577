import { useState } from 'react';
import '../AdminDashboard.css';
import './screens.css';

const DISPUTES = [
  { id: 'DSP-001', buyer: 'Fatuma Ali',    seller: "Jane's Boutique", item: 'Silk Maxi Dress',     amount: 'KES 8,500',  filed: '2 days ago',  status: 'open',       deposit: 'KES 50,000', desc: 'Item received was a different colour from what was ordered online.' },
  { id: 'DSP-002', buyer: 'Brian Njoroge', seller: 'PK Fashion',      item: 'Men\'s Bomber Jacket', amount: 'KES 12,000', filed: '3 days ago',  status: 'open',       deposit: 'KES 50,000', desc: 'Package arrived damaged. Zipper broken on delivery.' },
  { id: 'DSP-003', buyer: 'Lucy Kamande',  seller: 'Amina Store',     item: 'Ankara Print Set',    amount: 'KES 4,200',  filed: '5 days ago',  status: 'resolved',   deposit: 'KES 50,000', desc: 'Wrong size delivered. Size 14 ordered, received size 10.' },
  { id: 'DSP-004', buyer: 'John Mwangi',   seller: 'GW Styles',       item: 'Leather Handbag',     amount: 'KES 22,000', filed: '1 week ago',  status: 'escalated',  deposit: 'KES 50,000', desc: 'Item never arrived. Tracking shows delivered but buyer denies receipt.' },
  { id: 'DSP-005', buyer: 'Amina Ali',     seller: 'DO Fashion',      item: 'Summer Kaftan',       amount: 'KES 3,800',  filed: '2 weeks ago', status: 'resolved',   deposit: 'KES 50,000', desc: 'Fabric quality much lower than shown in photos.' },
];

const statusBadge = {
  open:      'ad-badge--amber',
  resolved:  'ad-badge--green',
  escalated: 'ad-badge--red',
};
const statusLabel = { open: 'Open', resolved: 'Resolved', escalated: 'Escalated' };

const SUMMARY = [
  { label: 'Open Disputes',     val: 2, cls: 'ad-badge--amber' },
  { label: 'Resolved',          val: 2, cls: 'ad-badge--green' },
  { label: 'Escalated',         val: 1, cls: 'ad-badge--red'   },
  { label: 'Total Filed',       val: 5, cls: 'ad-badge--muted' },
];

export default function DisputesScreen() {
  const [tab, setTab]       = useState('all');
  const [expanded, setExp]  = useState(null);

  const filtered = tab === 'all' ? DISPUTES : DISPUTES.filter(d => d.status === tab);

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Disputes</h1>
          <p>Buyer complaints resolved using seller security deposits. Review and investigate each case.</p>
        </div>
      </div>

      {/* Summary */}
      <div className="dp-summary-grid">
        {SUMMARY.map(s => (
          <div key={s.label} className="ad-stat-card">
            <p className="ad-stat-label">{s.label}</p>
            <p className="ad-stat-value">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Info */}
      <div className="ad-info-box">
        <span className="material-symbols-outlined">info</span>
        <p>
          <strong>Resolution policy:</strong> Investigate both sides before deducting from the seller's security deposit.
          Document all evidence. Escalated disputes require supervisor review before resolution.
        </p>
      </div>

      {/* Tabs */}
      <div className="ad-tabs">
        {['all', 'open', 'escalated', 'resolved'].map(t => (
          <button key={t} className={`ad-tab ${tab === t ? 'ad-tab--active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t !== 'all' && (
              <span className="ad-tab-badge">{DISPUTES.filter(d => d.status === t).length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="ad-card">
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Buyer</th>
                <th>Seller / Item</th>
                <th>Amount</th>
                <th>Filed</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(d => (
                <>
                  <tr key={d.id} style={{ cursor: 'pointer' }} onClick={() => setExp(expanded === d.id ? null : d.id)}>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ad-primary)', fontWeight: 700 }}>{d.id}</td>
                    <td style={{ fontWeight: 600, fontSize: 14 }}>{d.buyer}</td>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 13 }}>{d.seller}</p>
                      <p style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{d.item}</p>
                    </td>
                    <td style={{ fontWeight: 700, fontSize: 13 }}>{d.amount}</td>
                    <td style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{d.filed}</td>
                    <td><span className={`ad-badge ${statusBadge[d.status]}`}>{statusLabel[d.status]}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="ad-icon-btn" title="View details">
                        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                          {expanded === d.id ? 'expand_less' : 'expand_more'}
                        </span>
                      </button>
                    </td>
                  </tr>
                  {expanded === d.id && (
                    <tr key={`${d.id}-detail`}>
                      <td colSpan={7} style={{ padding: 0, background: 'var(--ad-surface-low)' }}>
                        <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                          <div className="dp-detail-card">
                            <p className="dp-detail-label">Buyer's complaint</p>
                            <p className="dp-detail-value" style={{ fontWeight: 400, fontSize: 13, lineHeight: 1.6 }}>{d.desc}</p>
                          </div>
                          <div className="dp-detail-card">
                            <p className="dp-detail-label">Seller deposit</p>
                            <p className="dp-detail-value">{d.deposit}</p>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {d.status === 'open' || d.status === 'escalated' ? (
                              <>
                                <button className="ad-btn ad-btn--approve" style={{ justifyContent: 'center' }}>
                                  <span className="material-symbols-outlined">check_circle</span>
                                  Resolve in Buyer's Favour
                                </button>
                                <button className="ad-btn ad-btn--ghost" style={{ justifyContent: 'center' }}>
                                  <span className="material-symbols-outlined">gavel</span>
                                  Escalate
                                </button>
                                <button className="ad-btn ad-btn--danger" style={{ justifyContent: 'center' }}>
                                  <span className="material-symbols-outlined">cancel</span>
                                  Dismiss
                                </button>
                              </>
                            ) : (
                              <p style={{ fontSize: 13, color: 'var(--ad-on-muted)', fontStyle: 'italic', marginTop: 8 }}>This dispute has been resolved.</p>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ad-pagination">
          <span className="ad-pagination-info">Showing {filtered.length} of {DISPUTES.length} disputes</span>
          <div className="ad-pagination-btns">
            <button className="ad-pagination-btn" disabled><span className="material-symbols-outlined">chevron_left</span></button>
            <button className="ad-pagination-btn"><span className="material-symbols-outlined">chevron_right</span></button>
          </div>
        </div>
      </div>
    </div>
  );
}
