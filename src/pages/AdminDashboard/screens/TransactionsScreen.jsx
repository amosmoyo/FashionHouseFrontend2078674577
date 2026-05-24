import { useState } from 'react';
import '../AdminDashboard.css';
import './screens.css';

const TRANSACTIONS = [
  { receipt: 'QAB1234XY', seller: "Jane's Boutique",  buyer: 'Fatuma Ali',    amount: 'KES 8,500',  date: '21 May 2026, 10:14 AM', method: 'M-Pesa', status: 'confirmed' },
  { receipt: 'QAC5678ZW', seller: 'PK Fashion',       buyer: 'Brian Njoroge', amount: 'KES 12,000', date: '21 May 2026, 09:02 AM', method: 'M-Pesa', status: 'confirmed' },
  { receipt: 'QAD8821AB', seller: 'Amina Store',      buyer: 'Lucy Kamande',  amount: 'KES 4,200',  date: '20 May 2026, 04:30 PM', method: 'M-Pesa', status: 'confirmed' },
  { receipt: 'QAE9901CD', seller: 'GW Styles',        buyer: 'John Mwangi',   amount: 'KES 22,000', date: '20 May 2026, 02:15 PM', method: 'M-Pesa', status: 'pending'   },
  { receipt: 'QAF3312EF', seller: 'DO Fashion',       buyer: 'Amina Ali',     amount: 'KES 3,800',  date: '19 May 2026, 11:45 AM', method: 'M-Pesa', status: 'confirmed' },
  { receipt: 'QAG7743GH', seller: "Jane's Boutique",  buyer: 'Grace Wanjiku', amount: 'KES 6,700',  date: '19 May 2026, 10:00 AM', method: 'M-Pesa', status: 'failed'    },
  { receipt: 'QAH5566IJ', seller: 'PK Fashion',       buyer: 'David Ochieng', amount: 'KES 9,100',  date: '18 May 2026, 03:20 PM', method: 'M-Pesa', status: 'confirmed' },
];

const SUMMARY = [
  { label: 'Total Volume',   val: 'KES 66,300', delta: 'This month' },
  { label: 'Confirmed',      val: '6',          delta: 'Transactions' },
  { label: 'Pending',        val: '1',          delta: 'Awaiting confirmation' },
];

const statusBadge = {
  confirmed: 'ad-badge--green',
  pending:   'ad-badge--amber',
  failed:    'ad-badge--red',
};

export default function TransactionsScreen() {
  const [search, setSearch] = useState('');

  const filtered = TRANSACTIONS.filter(t =>
    !search || t.receipt.toLowerCase().includes(search.toLowerCase()) ||
    t.seller.toLowerCase().includes(search.toLowerCase()) ||
    t.buyer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Transactions</h1>
          <p>M-Pesa payment audit trail. Read only — admin cannot modify transaction records.</p>
        </div>
        <button className="ad-btn ad-btn--outline">
          <span className="material-symbols-outlined">download</span>
          Export CSV
        </button>
      </div>

      {/* Read-only notice */}
      <div className="tx-readonly-note">
        <span className="material-symbols-outlined">lock</span>
        This is a read-only audit trail. No edits or deletions are permitted on transaction records.
      </div>

      {/* Summary */}
      <div className="tx-summary-grid">
        {SUMMARY.map(s => (
          <div key={s.label} className="ad-stat-card">
            <p className="ad-stat-label">{s.label}</p>
            <p className="ad-stat-value">{s.val}</p>
            <p className="ad-stat-delta ad-stat-delta--muted">{s.delta}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20 }}>
        <div className="ad-search-wrap" style={{ maxWidth: 320 }}>
          <span className="material-symbols-outlined ad-search-icon">search</span>
          <input
            className="ad-search"
            placeholder="Search receipt, seller or buyer…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="ad-card">
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>M-Pesa Receipt</th>
                <th>Seller</th>
                <th>Buyer</th>
                <th>Amount</th>
                <th>Date &amp; Time</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => (
                <tr key={i}>
                  <td className="tx-receipt">{t.receipt}</td>
                  <td style={{ fontSize: 13, fontWeight: 600 }}>{t.seller}</td>
                  <td style={{ fontSize: 13, color: 'var(--ad-on-muted)' }}>{t.buyer}</td>
                  <td style={{ fontSize: 14, fontWeight: 700 }}>{t.amount}</td>
                  <td style={{ fontSize: 12, color: 'var(--ad-on-muted)' }}>{t.date}</td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ad-on-muted)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#10b981' }}>phone_android</span>
                      {t.method}
                    </span>
                  </td>
                  <td><span className={`ad-badge ${statusBadge[t.status]}`}>{t.status}</span></td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ad-on-muted)', fontStyle: 'italic' }}>
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="ad-pagination">
          <span className="ad-pagination-info">Showing {filtered.length} of {TRANSACTIONS.length} records</span>
          <div className="ad-pagination-btns">
            <button className="ad-pagination-btn" disabled><span className="material-symbols-outlined">chevron_left</span></button>
            <button className="ad-pagination-btn"><span className="material-symbols-outlined">chevron_right</span></button>
          </div>
        </div>
      </div>
    </div>
  );
}
