import { useState } from 'react';
import '../AdminDashboard.css';
import './screens.css';

const INIT_CATEGORIES = [
  { id: 1, name: 'Dresses',      icon: 'checkroom',    count: 142, sizes: ['XS','S','M','L','XL','XXL'] },
  { id: 2, name: 'Tops',         icon: 'dry_cleaning', count: 98,  sizes: ['XS','S','M','L','XL'] },
  { id: 3, name: 'Trousers',     icon: 'checkroom',    count: 76,  sizes: ['26','28','30','32','34','36'] },
  { id: 4, name: 'Footwear',     icon: 'steps',        count: 54,  sizes: ['36','37','38','39','40','41','42','43','44'] },
  { id: 5, name: 'Accessories',  icon: 'watch',        count: 210, sizes: ['One Size'] },
  { id: 6, name: 'Outerwear',    icon: 'downhill_skiing', count: 33, sizes: ['S','M','L','XL','XXL'] },
  { id: 7, name: 'Swimwear',     icon: 'pool',         count: 21,  sizes: ['XS','S','M','L','XL'] },
  { id: 8, name: 'Traditional',  icon: 'auto_awesome', count: 67,  sizes: ['XS','S','M','L','XL','XXL','XXXL'] },
];

export default function CategoriesScreen() {
  const [categories, setCategories] = useState(INIT_CATEGORIES);
  const [form, setForm] = useState({ name: '', icon: 'category', sizes: '' });
  const [feedback, setFeedback] = useState(null);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setFeedback({ type: 'error', msg: 'Category name is required.' }); return; }
    const sizes = form.sizes.split(',').map(s => s.trim()).filter(Boolean);
    setCategories(p => [...p, {
      id: Date.now(),
      name: form.name.trim(),
      icon: form.icon || 'category',
      count: 0,
      sizes: sizes.length ? sizes : ['One Size'],
    }]);
    setForm({ name: '', icon: 'category', sizes: '' });
    setFeedback({ type: 'ok', msg: `Category "${form.name}" added.` });
    setTimeout(() => setFeedback(null), 3000);
  };

  const del = id => setCategories(p => p.filter(c => c.id !== id));

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Categories</h1>
          <p>Global product categories and sizes used across all seller stores on Kuluu.</p>
        </div>
      </div>

      <div className="cat-grid">
        {/* Category list */}
        <div>
          <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 18, fontWeight: 700, marginBottom: 16, color: 'var(--ad-on-surface)' }}>
            All Categories ({categories.length})
          </h2>
          <div className="ad-card">
            {categories.map(c => (
              <div key={c.id} className="cat-item">
                <div className="cat-item-icon">
                  <span className="material-symbols-outlined">{c.icon}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p className="cat-item-name">{c.name}</p>
                  <p className="cat-item-count">{c.count} products</p>
                  <div className="cat-sizes-wrap" style={{ marginTop: 6 }}>
                    {c.sizes.map(s => <span key={s} className="cat-size-chip">{s}</span>)}
                  </div>
                </div>
                <div className="cat-item-actions">
                  <button className="cat-action-btn" title="Edit">
                    <span className="material-symbols-outlined">edit</span>
                  </button>
                  <button className="cat-action-btn cat-action-btn--del" title="Delete" onClick={() => del(c.id)}>
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add category form */}
        <div>
          <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 18, fontWeight: 700, marginBottom: 16, color: 'var(--ad-on-surface)' }}>
            Add Category
          </h2>
          <div className="ad-card cat-add-form">
            <form onSubmit={handleAdd} className="cat-add-form-fields">
              {feedback && (
                <div className={`ad-feedback ad-feedback--${feedback.type === 'ok' ? 'ok' : 'error'}`}>
                  {feedback.msg}
                </div>
              )}

              <div className="ad-field">
                <label className="ad-label">Category Name</label>
                <input
                  className="ad-input"
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Dresses"
                  required
                />
              </div>

              <div className="ad-field">
                <label className="ad-label">Icon (Material Symbol name)</label>
                <input
                  className="ad-input"
                  value={form.icon}
                  onChange={e => setForm(p => ({ ...p, icon: e.target.value }))}
                  placeholder="e.g. checkroom"
                />
                {form.icon && (
                  <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ad-on-muted)' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 22, color: 'var(--ad-primary)' }}>{form.icon}</span>
                    Preview
                  </div>
                )}
              </div>

              <div className="ad-field">
                <label className="ad-label">Available Sizes (comma-separated)</label>
                <input
                  className="ad-input"
                  value={form.sizes}
                  onChange={e => setForm(p => ({ ...p, sizes: e.target.value }))}
                  placeholder="XS, S, M, L, XL, XXL"
                />
                <p style={{ fontSize: 11, color: 'var(--ad-on-muted)', marginTop: 4 }}>Leave blank for "One Size"</p>
              </div>

              <button type="submit" className="ad-btn ad-btn--primary" style={{ alignSelf: 'flex-start' }}>
                <span className="material-symbols-outlined">add</span>
                Add Category
              </button>
            </form>
          </div>

          {/* Sizes reference */}
          <div className="ad-info-box" style={{ marginTop: 20 }}>
            <span className="material-symbols-outlined">info</span>
            <p>
              Category sizes are used as the default options when sellers list products under that category.
              Sellers can choose from these preset sizes only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
