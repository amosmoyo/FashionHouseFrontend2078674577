import '../AdminDashboard.css';
import './screens.css';

const THEMES = [
  {
    name: 'Clean',
    live: true,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCf76-f0Bbb_g86HDhgfhTmYPv8NZlwmb8f-spHKUvUDtTZKEeI7HsF6SH7Ca1AbAoJJirPnISFY01t3hmYa6f6knRvjxThz9wPPMeBTNjrdxQeU0DseV85pGcGI15zBP0phBGXLevZHnI14o8axL_q0O247FUWfNGHD33aaLA0Litsrr8udJKyUrybMUCeahgIk4xrauDjzYVNtnIAAxcbV0yMDcy4hAgvkx60yEteKaCpmtwNxIlAogROoZHixMS_pnlTcMDoWRZ3',
    desc: 'Minimal layout, generous whitespace, and sophisticated serif typography tailored for luxury boutiques looking for a refined aesthetic.',
  },
  {
    name: 'Bold',
    live: true,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCCKpp_CmOrfooma1QHrMAdIqSwbho3EMExdtT_X8_7-SYGqiB9my6ewiTCiAOldN_teQl7GqmDXtDCcuj-B2g7lJv3cxqAEagv6ROO4sR3G4_L3XnOUI6LraFJeIhPRfUHlpsfCVBvWwF0aaZ-5iLS0gXoiEx_ZxNceOX_2LpS8J7mYqWUbkrBEDx6EIv2Yq9zCL4ibXkSx4Htt9b209EisrtbVlsS0TcerC3YMJSESkz3gV2QClgXdpw712Pl00jZlKW-pCQf1T2G',
    desc: 'Strong hero sections, vibrant colours, and dynamic grid layouts designed for modern streetwear brands that want to make a statement.',
  },
];

const CUSTOMISE = [
  { icon: 'colorize',       name: 'Primary colour',  sub: 'Brand identity'    },
  { icon: 'format_paint',   name: 'Secondary colour', sub: 'Accent elements'  },
  { icon: 'font_download',  name: 'Font pair',        sub: 'Typography system' },
  { icon: 'brand_awareness',name: 'Logo',             sub: 'Brand assets'     },
];

const FONT_PAIRS = [
  { style: 'Classic', pair: 'Playfair Display + Inter', previewHead: 'Luxury', previewBody: 'Collection' },
  { style: 'Modern',  pair: 'Poppins',                  previewHead: 'Clean Studio', previewBody: null   },
  { style: 'Bold',    pair: 'Oswald',                   previewHead: 'STREET EDGE',  previewBody: null   },
];

export default function ThemesScreen() {
  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Themes</h1>
          <p>Manage the storefront themes available to sellers. Two themes are live.</p>
        </div>
        <button className="ad-btn ad-btn--outline">
          <span className="material-symbols-outlined">visibility</span>
          Preview Theme
        </button>
      </div>

      {/* Theme cards */}
      <div className="th-grid">
        {THEMES.map(t => (
          <div key={t.name} className="th-card">
            <div className="th-card-img">
              <img src={t.img} alt={`${t.name} theme preview`} />
              {t.live && <div className="th-live-badge">Live</div>}
            </div>
            <div className="th-card-body">
              <h3 className="th-card-title">{t.name}</h3>
              <p className="th-card-desc">{t.desc}</p>
              <div className="th-card-actions">
                <button className="ad-btn ad-btn--approve">
                  <span className="material-symbols-outlined">edit</span>
                  Edit Theme
                </button>
                <button className="ad-btn ad-btn--ghost">
                  <span className="material-symbols-outlined">visibility</span>
                  Preview
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* What sellers can customise */}
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 22, fontWeight: 700, marginBottom: 20, color: 'var(--ad-on-surface)' }}>
          What sellers can customise
        </h2>
        <div className="th-customize-grid">
          {CUSTOMISE.map(c => (
            <div key={c.name} className="th-cust-card">
              <span className="material-symbols-outlined">{c.icon}</span>
              <p className="th-cust-name">{c.name}</p>
              <p className="th-cust-sub">{c.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Font pairs table */}
      <div>
        <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 22, fontWeight: 700, marginBottom: 20, color: 'var(--ad-on-surface)' }}>
          Available font pairs
        </h2>
        <div className="ad-card">
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Theme Style</th>
                  <th>Font Pair</th>
                  <th>Preview</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {FONT_PAIRS.map(f => (
                  <tr key={f.style}>
                    <td style={{ fontWeight: 700 }}>{f.style}</td>
                    <td style={{ color: 'var(--ad-on-muted)' }}>{f.pair}</td>
                    <td>
                      {f.style === 'Classic' && (
                        <span>
                          <span style={{ fontStyle: 'italic', fontFamily: 'Georgia, serif', fontSize: 18, marginRight: 8 }}>{f.previewHead}</span>
                          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13 }}>{f.previewBody}</span>
                        </span>
                      )}
                      {f.style === 'Modern' && (
                        <span style={{ fontWeight: 500, fontSize: 16 }}>{f.previewHead}</span>
                      )}
                      {f.style === 'Bold' && (
                        <span style={{ fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: 16 }}>{f.previewHead}</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="ad-btn ad-btn--outline" style={{ padding: '6px 16px', fontSize: 10 }}>Select</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
