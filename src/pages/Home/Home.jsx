import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone } from 'lucide-react';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import './Home.css';

/* ── Static category data ──
   productId maps to a real mock product (1–6) for the detail page link.
   Items without productId fall back to /shop.
── */
const categories = {
  men: [
    {
      id: 1,
      productId: 2,
      name: 'Tailored Gold Suit',
      desc: 'Bespoke Italian wool with gold threading.',
      price: 'KES 320,000',
      oldPrice: 'KES 376,000',
      badge: '-15%',
      img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800',
    },
    { id: 2, productId: 3, name: 'Heritage Loafers', desc: 'Hand-burnished calfskin leather.', price: 'KES 115,000', img: null },
    { id: 3, productId: 5, name: 'Silk-Lined Overcoat', desc: 'Double-faced cashmere with silk lining.', price: 'KES 420,000', img: null },
    { id: 4, name: 'Pima Cotton Shirt', desc: 'Sustainably sourced fine-weave cotton.', price: 'KES 31,000', img: null },
  ],
  women: [
    {
      id: 5,
      productId: 6,
      name: 'Evening Silk Gown',
      desc: 'Fluid silk-satin with hand-draped details.',
      price: 'KES 240,000',
      oldPrice: 'KES 300,000',
      badge: '-20%',
      img: 'https://images.unsplash.com/photo-1539109136881-3be06109e7c6?auto=format&fit=crop&q=80&w=800',
    },
    { id: 6, productId: 1, name: 'Aurelia Clutch', desc: 'Pebbled leather with gold hardware.', price: 'KES 156,000', img: null },
    { id: 7, productId: 4, name: 'Heritage Scarf', desc: 'Hand-rolled edges, 100% mulberry silk.', price: 'KES 45,500', img: null },
    { id: 8, name: 'Power Blazer', desc: 'Structured fit with gold-tone buttons.', price: 'KES 201,500', img: null },
  ],
  kids: [
    { id: 9, name: 'Petite Tuxedo', desc: 'Scaled perfection for the young gentleman.', price: 'KES 58,500', img: null },
    { id: 10, name: 'Cashmere Cardigan', desc: 'Pure organic cashmere for gentle comfort.', price: 'KES 36,400', img: null },
    { id: 11, name: 'Silk Party Dress', desc: 'Organza layers with silk floral accents.', price: 'KES 50,700', img: null },
    {
      id: 12,
      name: 'Embroidered Tunic',
      desc: 'Traditional motifs in modern miniature.',
      price: 'KES 25,740',
      oldPrice: 'KES 28,600',
      badge: '-10%',
      img: null,
    },
  ],
  accessories: [
    {
      id: 13,
      productId: 1,
      name: 'Hand-Stitched Pouch',
      desc: 'Full-grain Italian calf leather.',
      price: 'KES 71,500',
      img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800',
    },
    {
      id: 14,
      productId: 4,
      name: 'Solid Gold Studs',
      desc: '18k brushed gold with ethical gems.',
      price: 'KES 185,250',
      oldPrice: 'KES 195,000',
      badge: '-5%',
      img: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800',
    },
    { id: 15, name: 'Aviator Shades', desc: 'Handmade acetate with polarized lenses.', price: 'KES 54,600', img: null },
    { id: 16, name: 'Chronograph IV', desc: 'Swiss movement, sapphire crystal face.', price: 'KES 754,000', img: null },
  ],
};

const ProductCard = ({ item }) => {
  const dest = item.productId ? `/product/${item.productId}` : '/shop';
  return (
    <Link to={dest} className="hp-product-card">
      <div className="hp-product-img">
        {item.img ? (
          <img src={item.img} alt={item.name} />
        ) : (
          <div className="hp-product-placeholder">
            <span className="hp-placeholder-icon">&#xe40d;</span>
          </div>
        )}
        {item.badge && <span className="hp-product-badge">{item.badge}</span>}
      </div>
      <h4 className="hp-product-name">{item.name}</h4>
      <p className="hp-product-desc">{item.desc}</p>
      <div className="hp-product-price">
        <span className={item.oldPrice ? 'hp-price-sale' : 'hp-price'}>{item.price}</span>
        {item.oldPrice && <span className="hp-price-old">{item.oldPrice}</span>}
      </div>
    </Link>
  );
};

const CategoryRow = ({ title, items }) => (
  <div className="hp-category-row">
    <div className="hp-category-header">
      <h3 className="hp-category-title">{title}</h3>
      <Link to="/shop" className="hp-show-more">Show More</Link>
    </div>
    <div className="hp-products-grid">
      {items.map(item => <ProductCard key={item.id} item={item} />)}
    </div>
  </div>
);

const Home = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: 'Bespoke Consultation', message: '' });

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <div className="home-page">
      <Navbar />

      {/* ── 1. Hero ── */}
      <header className="hp-hero">
        <img
          className="hp-hero-bg"
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=1920"
          alt="Hero editorial"
        />
        <div className="hp-hero-gradient" />
        <div className="hp-hero-content">
          <p className="hp-hero-eyebrow">Latest Arrival — Collection 2026</p>
          <h1 className="hp-hero-title">
            Gold <em>Standard</em>
          </h1>
          <p className="hp-hero-body">
            Elevating the essence of tailored perfection with the signature Kuluu gold stitch.
          </p>
          <Link to="/shop" className="hp-hero-cta">Shop The Piece</Link>
        </div>
        <div className="hp-hero-dots">
          <span className="hp-dot active" />
          <span className="hp-dot" />
          <span className="hp-dot" />
        </div>
      </header>

      {/* ── 2. Global Discount Banner ── */}
      <section className="hp-discount">
        <div className="hp-discount-inner">
          <div className="hp-discount-copy">
            <h2 className="hp-discount-heading">Global Grace Event</h2>
            <p className="hp-discount-sub">
              Experience the fusion of heritage and modernity. Exclusive seasonal pricing across all our global ateliers.
            </p>
            <div className="hp-discount-stats">
              <div className="hp-stat">
                <span className="hp-stat-value">30% OFF</span>
                <span className="hp-stat-label">Site Wide</span>
              </div>
              <div className="hp-stat-divider" />
              <div className="hp-stat">
                <span className="hp-stat-value">FREE</span>
                <span className="hp-stat-label">Global Shipping</span>
              </div>
            </div>
          </div>
          <div className="hp-discount-tiles">
            {['Men', 'Women', 'Kids'].map(cat => (
              <Link key={cat} to={`/shop?category=${cat.toLowerCase()}`} className="hp-discount-tile">
                <h4>{cat}</h4>
                <span>Shop Offers</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. Top Categories ── */}
      <section className="hp-categories">
        <div className="hp-section-heading">
          <h2>Top Categories</h2>
          <div className="hp-heading-bar" />
        </div>
        <CategoryRow title="Men" items={categories.men} />
        <CategoryRow title="Women" items={categories.women} />
        <CategoryRow title="Kids" items={categories.kids} />
        <CategoryRow title="Accessories" items={categories.accessories} />
      </section>

      {/* ── 4. Contact ── */}
      <section className="hp-contact">
        <div className="hp-contact-inner">
          <div className="hp-contact-info">
            <h2 className="hp-contact-heading">
              Connect With <em>Grace</em>
            </h2>
            <p className="hp-contact-sub">
              Whether you are seeking a bespoke consultation or have inquiries regarding our collections, our concierge is at your service.
            </p>
            <div className="hp-contact-items">
              <div className="hp-contact-item">
                <MapPin size={28} className="hp-contact-icon" />
                <div>
                  <h4>Flagship Atelier</h4>
                  <p>Karen Waterfront, Suite 102<br />Nairobi, Kenya</p>
                </div>
              </div>
              <div className="hp-contact-item">
                <Mail size={28} className="hp-contact-icon" />
                <div>
                  <h4>Email Concierge</h4>
                  <p>concierge@kuluufashion.com</p>
                </div>
              </div>
              <div className="hp-contact-item">
                <Phone size={28} className="hp-contact-icon" />
                <div>
                  <h4>Direct Line</h4>
                  <p>+254 700 000 000</p>
                </div>
              </div>
            </div>
          </div>

          <div className="hp-contact-form-wrap">
            <form className="hp-contact-form" onSubmit={e => e.preventDefault()}>
              <div className="hp-form-row">
                <div className="hp-form-group">
                  <label htmlFor="c-name">Full Name</label>
                  <input id="c-name" name="name" type="text" placeholder="John Doe" value={formData.name} onChange={handleChange} />
                </div>
                <div className="hp-form-group">
                  <label htmlFor="c-email">Email Address</label>
                  <input id="c-email" name="email" type="email" placeholder="john@example.com" value={formData.email} onChange={handleChange} />
                </div>
              </div>
              <div className="hp-form-group">
                <label htmlFor="c-subject">Subject</label>
                <select id="c-subject" name="subject" value={formData.subject} onChange={handleChange}>
                  <option>Bespoke Consultation</option>
                  <option>Online Order Inquiry</option>
                  <option>Press &amp; Media</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="hp-form-group">
                <label htmlFor="c-message">Message</label>
                <textarea id="c-message" name="message" rows="4" placeholder="How may we assist you?" value={formData.message} onChange={handleChange} />
              </div>
              <button type="submit" className="hp-form-submit">Send Inquiry</button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
