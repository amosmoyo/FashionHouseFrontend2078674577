import { useState, useEffect } from 'react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';

function jsonToCsv(json) {
  try { return JSON.parse(json).join(', '); } catch { return json || ''; }
}

const THEME_TYPES = ['elegant', 'minimal', 'bold'];

const BLANK_CREATE = { type: 'elegant', category: '', description: '', previewImageUrl: '', isActive: true };

export default function ThemesScreen({ token }) {
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showCreate, setShowCreate] = useState(false);
  const [editTheme, setEditTheme] = useState(null);
  const [deleteTheme, setDeleteTheme] = useState(null);

  const [form, setForm] = useState(BLANK_CREATE);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const load = () => {
    setLoading(true);
    authApi.getThemes({ token })
      .then(res => {
        if (!res.success) { setError('Failed to load themes.'); return; }
        setThemes(res.data || []);
      })
      .catch(() => setError('Network error.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (token) load(); }, [token]);

  const openCreate = () => {
    setForm(BLANK_CREATE);
    setFormError(null);
    setShowCreate(true);
  };

  const openEdit = (t) => {
    setForm({
      type:            t.type            || 'elegant',
      category:        t.category        || '',
      description:     t.description     || '',
      previewImageUrl: t.previewImageUrl || '',
      sortOrder:       t.sortOrder       ?? 0,
    });
    setFormError(null);
    setEditTheme(t);
  };

  const closeModals = () => { setShowCreate(false); setEditTheme(null); setDeleteTheme(null); setFormError(null); setDeleteError(null); };

  const handleFormChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.type || !form.category) { setFormError('Type and Category are required.'); return; }
    setSubmitting(true);
    setFormError(null);
    const res = await authApi.createTheme({
      token,
      type:            form.type,
      category:        form.category,
      description:     form.description,
      previewImageUrl: form.previewImageUrl,
      isActive:        form.isActive,
    });
    setSubmitting(false);
    if (!res.success) { setFormError(res.error || 'Failed to create theme.'); return; }
    closeModals();
    load();
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!form.type || !form.category) { setFormError('Type and Category are required.'); return; }
    setSubmitting(true);
    setFormError(null);
    const res = await authApi.updateTheme({
      token,
      id:              editTheme.id,
      type:            form.type,
      category:        form.category,
      description:     form.description,
      previewImageUrl: form.previewImageUrl || undefined,
      sortOrder:       form.sortOrder !== '' ? Number(form.sortOrder) : undefined,
    });
    setSubmitting(false);
    if (!res.success) { setFormError(res.error || 'Failed to update theme.'); return; }
    closeModals();
    load();
  };

  const handleToggle = async (t) => {
    setToggling(t.id);
    const res = await authApi.toggleTheme({ token, id: t.id });
    if (res.success) {
      setThemes(prev => prev.map(th => th.id === t.id ? { ...th, isActive: !th.isActive } : th));
    }
    setToggling(null);
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    const res = await authApi.deleteTheme({ token, id: deleteTheme.id });
    setDeleting(false);
    if (!res.success) { setDeleteError(res.error || 'Failed to delete theme.'); return; }
    closeModals();
    load();
  };

  const activeCount = themes.filter(t => t.isActive).length;

  return (
    <div>
      {/* Header */}
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Themes</h1>
          <p>Manage storefront theme templates available to sellers. {!loading && `${activeCount} of ${themes.length} active.`}</p>
        </div>
        <button className="ad-btn ad-btn--primary" onClick={openCreate}>
          <span className="material-symbols-outlined">add</span>
          Register Theme
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="th-alert th-alert--error">
          <span className="material-symbols-outlined">error</span> {error}
          <button className="th-alert-retry" onClick={load}>Retry</button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="th-grid">
          {[0,1,2].map(i => <div key={i} className="th-card th-card--skeleton" />)}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && themes.length === 0 && (
        <div className="th-empty">
          <span className="material-symbols-outlined th-empty-icon">palette</span>
          <p className="th-empty-title">No themes registered yet</p>
          <p className="th-empty-sub">Register the first theme template to make it available to sellers.</p>
          <button className="ad-btn ad-btn--primary" onClick={openCreate}>
            <span className="material-symbols-outlined">add</span>
            Register Theme
          </button>
        </div>
      )}

      {/* Theme grid */}
      {!loading && themes.length > 0 && (
        <div className="th-grid">
          {themes.map(t => (
            <div key={t.id} className="th-card">
              <div className="th-card-img">
                {t.previewImageUrl
                  ? <img src={t.previewImageUrl} alt={t.name} />
                  : (
                    <div className="th-img-placeholder">
                      <span className="material-symbols-outlined">palette</span>
                    </div>
                  )
                }
                <div className={`th-status-badge ${t.isActive ? 'th-status-badge--active' : 'th-status-badge--inactive'}`}>
                  {t.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>
              <div className="th-card-body">
                <div className="th-card-top">
                  <div>
                    <h3 className="th-card-title">{t.name}</h3>
                    <p className="th-card-slug">/{t.slug}</p>
                    {t.category && <span className="th-category-tag">{t.category}</span>}
                  </div>
                  <button
                    className={`th-toggle-btn ${t.isActive ? 'th-toggle-btn--on' : 'th-toggle-btn--off'}`}
                    onClick={() => handleToggle(t)}
                    disabled={toggling === t.id}
                    title={t.isActive ? 'Deactivate' : 'Activate'}
                  >
                    <span className={`th-toggle-knob${t.isActive ? ' th-toggle-knob--on' : ''}`} />
                  </button>
                </div>
                <p className="th-card-desc">{t.description || <em style={{ color: 'var(--ad-on-muted)' }}>No description</em>}</p>
                {t.fontOptionsJson && t.fontOptionsJson !== '[]' && (
                  <div className="th-meta-row">
                    <span className="material-symbols-outlined th-meta-icon">font_download</span>
                    <span className="th-meta-text">{jsonToCsv(t.fontOptionsJson)}</span>
                  </div>
                )}
                {t.sectionOrderJson && t.sectionOrderJson !== '[]' && (
                  <div className="th-meta-row">
                    <span className="material-symbols-outlined th-meta-icon">view_agenda</span>
                    <span className="th-meta-text">{jsonToCsv(t.sectionOrderJson)}</span>
                  </div>
                )}
                <div className="th-card-actions">
                  <button className="ad-btn ad-btn--outline" style={{ flex: 1 }} onClick={() => openEdit(t)}>
                    <span className="material-symbols-outlined">edit</span>
                    Edit
                  </button>
                  <button className="ad-btn th-btn--danger" onClick={() => { setDeleteTheme(t); setDeleteError(null); }}>
                    <span className="material-symbols-outlined">delete</span>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Create Modal ── */}
      {showCreate && (
        <div className="th-modal-overlay" onClick={closeModals}>
          <div className="th-modal" onClick={e => e.stopPropagation()}>
            <div className="th-modal-head">
              <h3 className="th-modal-title">Register new theme</h3>
              <button className="th-modal-close" onClick={closeModals}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleCreate} className="th-modal-body">
              <ThemeFormFields form={form} onChange={handleFormChange} isCreate />
              {formError && <div className="th-form-error"><span className="material-symbols-outlined">error</span> {formError}</div>}
              <div className="th-modal-actions">
                <button type="button" className="ad-btn ad-btn--outline" onClick={closeModals}>Cancel</button>
                <button type="submit" className="ad-btn ad-btn--primary" disabled={submitting}>
                  {submitting ? 'Registering…' : 'Register theme'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editTheme && (
        <div className="th-modal-overlay" onClick={closeModals}>
          <div className="th-modal" onClick={e => e.stopPropagation()}>
            <div className="th-modal-head">
              <h3 className="th-modal-title">Edit — {editTheme.name}</h3>
              <button className="th-modal-close" onClick={closeModals}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleUpdate} className="th-modal-body">
              <ThemeFormFields form={form} onChange={handleFormChange} isCreate={false} />
              {formError && <div className="th-form-error"><span className="material-symbols-outlined">error</span> {formError}</div>}
              <div className="th-modal-actions">
                <button type="button" className="ad-btn ad-btn--outline" onClick={closeModals}>Cancel</button>
                <button type="submit" className="ad-btn ad-btn--primary" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteTheme && (
        <div className="th-modal-overlay" onClick={closeModals}>
          <div className="th-modal th-modal--sm" onClick={e => e.stopPropagation()}>
            <div className="th-modal-head">
              <h3 className="th-modal-title">Delete theme?</h3>
              <button className="th-modal-close" onClick={closeModals}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="th-modal-body">
              <p className="th-delete-warning">
                You are about to permanently delete <strong>{deleteTheme.name}</strong>. This cannot be undone.
                If sellers are currently using this theme, their stores will be affected.
              </p>
              {deleteError && <div className="th-form-error"><span className="material-symbols-outlined">error</span> {deleteError}</div>}
              <div className="th-modal-actions">
                <button className="ad-btn ad-btn--outline" onClick={closeModals}>Cancel</button>
                <button className="ad-btn th-btn--danger" onClick={handleDelete} disabled={deleting}>
                  {deleting ? 'Deleting…' : 'Delete permanently'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ThemeFormFields({ form, onChange, isCreate }) {
  return (
    <div className="th-form-grid">
      {isCreate ? (
        <div className="th-form-field">
          <label className="th-form-label">Type <span style={{ color: '#b91c1c' }}>*</span></label>
          <select className="th-form-input" value={form.type} onChange={e => onChange('type', e.target.value)} required>
            {THEME_TYPES.map(t => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
          <p className="th-form-hint">Server generates the name and slug from type + category</p>
        </div>
      ) : (
        <div className="th-form-field">
          <label className="th-form-label">Type <span style={{ color: '#b91c1c' }}>*</span></label>
          <select className="th-form-input" value={form.type || 'elegant'} onChange={e => onChange('type', e.target.value)} required>
            {THEME_TYPES.map(t => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </div>
      )}
      <div className="th-form-field">
        <label className="th-form-label">Category <span style={{ color: '#b91c1c' }}>*</span></label>
        <input className="th-form-input" type="text" placeholder="e.g. fashion, boutique" value={form.category} onChange={e => onChange('category', e.target.value)} />
      </div>
      <div className="th-form-field th-form-field--full">
        <label className="th-form-label">Description</label>
        <textarea className="th-form-input th-form-textarea" rows={2} placeholder="Brief description of the theme" value={form.description} onChange={e => onChange('description', e.target.value)} />
      </div>
      <div className="th-form-field th-form-field--full">
        <label className="th-form-label">Preview Image URL</label>
        <input className="th-form-input" type="text" placeholder="https://cdn.kuluu.co.ke/themes/…/preview.png" value={form.previewImageUrl} onChange={e => onChange('previewImageUrl', e.target.value)} />
      </div>
      {isCreate && (
        <div className="th-form-field">
          <label className="th-form-label">Status</label>
          <label className="th-checkbox-label">
            <input type="checkbox" checked={form.isActive} onChange={e => onChange('isActive', e.target.checked)} />
            Active — visible to sellers
          </label>
        </div>
      )}
      {!isCreate && (
        <div className="th-form-field">
          <label className="th-form-label">Sort Order</label>
          <input className="th-form-input" type="number" min="0" placeholder="0" value={form.sortOrder ?? ''} onChange={e => onChange('sortOrder', e.target.value)} />
          <p className="th-form-hint">Display order in the theme catalog</p>
        </div>
      )}
    </div>
  );
}
