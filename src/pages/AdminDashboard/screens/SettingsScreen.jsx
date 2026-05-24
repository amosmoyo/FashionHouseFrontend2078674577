import { useState } from 'react';
import '../AdminDashboard.css';
import './screens.css';

const PLANS = [
  { key: 'basic',    label: 'Basic Plan',    price: '500' },
  { key: 'standard', label: 'Standard Plan', price: '1200' },
  { key: 'premium',  label: 'Premium Plan',  price: '2500' },
];

export default function SettingsScreen() {
  const [plans, setPlans]         = useState(PLANS.map(p => ({ ...p })));
  const [commission, setCommission] = useState('5');
  const [currency, setCurrency]   = useState('KES');
  const [saved, setSaved]         = useState(false);
  const [pdfName, setPdfName]     = useState(null);

  const updatePrice = (key, val) =>
    setPlans(prev => prev.map(p => p.key === key ? { ...p, price: val } : p));

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePdf = (e) => {
    const f = e.target.files[0];
    if (f) setPdfName(f.name);
  };

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Settings</h1>
          <p>Platform configuration — subscription prices, commission rates, and M-Pesa guide.</p>
        </div>
      </div>

      {saved && (
        <div className="ad-feedback ad-feedback--ok" style={{ marginBottom: 24 }}>
          Settings saved successfully.
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="set-grid">
          {/* Left column */}
          <div>
            {/* Subscription plans */}
            <div className="ad-card set-card" style={{ marginBottom: 24 }}>
              <div className="set-section-title">Subscription Plans</div>
              <div className="set-fields">
                {plans.map(p => (
                  <div key={p.key} className="ad-field">
                    <label className="ad-label">{p.label} (KES / month)</label>
                    <input
                      className="ad-input"
                      type="number"
                      min="0"
                      value={p.price}
                      onChange={e => updatePrice(p.key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Commission & currency */}
            <div className="ad-card set-card">
              <div className="set-section-title">Platform Rates</div>
              <div className="set-fields">
                <div className="set-field-row">
                  <div className="ad-field">
                    <label className="ad-label">Commission Rate (%)</label>
                    <input
                      className="ad-input"
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={commission}
                      onChange={e => setCommission(e.target.value)}
                    />
                    <p style={{ fontSize: 11, color: 'var(--ad-on-muted)', marginTop: 4 }}>
                      Applied to each completed sale on the platform.
                    </p>
                  </div>
                  <div className="ad-field">
                    <label className="ad-label">Platform Currency</label>
                    <select
                      className="ad-select"
                      value={currency}
                      onChange={e => setCurrency(e.target.value)}
                    >
                      <option value="KES">KES — Kenyan Shilling</option>
                      <option value="USD">USD — US Dollar</option>
                      <option value="UGX">UGX — Ugandan Shilling</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div>
            {/* M-Pesa guide */}
            <div className="ad-card set-mpesa-card" style={{ marginBottom: 24 }}>
              <div className="set-section-title">M-Pesa Seller Guide</div>
              <p style={{ fontSize: 13, color: 'var(--ad-on-muted)', lineHeight: 1.6, marginBottom: 16 }}>
                Upload the PDF guide that sellers receive explaining how to process M-Pesa payments
                and reconcile transactions within Kuluu.
              </p>
              <label className="set-pdf-zone" style={{ display: 'block', cursor: 'pointer' }}>
                <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={handlePdf} />
                <span className="material-symbols-outlined">upload_file</span>
                {pdfName ? (
                  <>
                    <p style={{ fontWeight: 700, color: 'var(--ad-primary)', marginTop: 4 }}>{pdfName}</p>
                    <span>Replace file</span>
                  </>
                ) : (
                  <>
                    <p>Drag &amp; drop or <span>browse</span></p>
                    <p style={{ fontSize: 11, marginTop: 4 }}>PDF only — max 10 MB</p>
                  </>
                )}
              </label>
              {pdfName && (
                <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ad-primary)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>picture_as_pdf</span>
                  {pdfName}
                  <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ad-on-muted)', fontSize: 11, textDecoration: 'underline' }} onClick={() => setPdfName(null)}>Remove</button>
                </div>
              )}
            </div>

            {/* Security deposit */}
            <div className="ad-card set-card">
              <div className="set-section-title">Seller Security Deposit</div>
              <div className="set-fields">
                <div className="ad-field">
                  <label className="ad-label">Required Deposit Amount (KES)</label>
                  <input className="ad-input" type="number" defaultValue="50000" min="0" />
                  <p style={{ fontSize: 11, color: 'var(--ad-on-muted)', marginTop: 4 }}>
                    Held in escrow. Used for dispute resolutions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 28, display: 'flex', gap: 12 }}>
          <button type="submit" className="ad-btn ad-btn--primary">
            <span className="material-symbols-outlined">save</span>
            Save Settings
          </button>
          <button type="button" className="ad-btn ad-btn--ghost" onClick={() => window.location.reload()}>
            Discard Changes
          </button>
        </div>
      </form>
    </div>
  );
}
