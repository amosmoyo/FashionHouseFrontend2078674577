import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Truck, RotateCcw, Shield, Heart, ChevronLeft } from 'lucide-react';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import { api } from '../../services/api';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api.getProductById(id).then(data => {
      setProduct(data);
      setActiveImg(0);
      setSelectedSize(null);
      setSelectedColor(data?.colors?.[0] ?? null);
    });
  }, [id]);

  if (!product) {
    return (
      <div className="pdp-loading">
        <Navbar />
        <div className="pdp-loading-inner">Loading…</div>
      </div>
    );
  }

  const gallery = product.images ?? [product.image];

  const handleAddToCart = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="pdp-page">
      <Navbar />

      <main className="pdp-main">
        {/* Breadcrumb */}
        <nav className="pdp-breadcrumb">
          <Link to="/" className="pdp-back">
            <ChevronLeft size={14} />
            Home
          </Link>
          <span className="pdp-bc-sep">/</span>
          <Link to="/shop" className="pdp-back">Shop</Link>
          <span className="pdp-bc-sep">/</span>
          <span className="pdp-bc-current">{product.name}</span>
        </nav>

        <div className="pdp-layout">

          {/* ── Gallery ── */}
          <div className="pdp-gallery">
            {/* Thumbnails */}
            <div className="pdp-thumbs">
              {gallery.map((src, i) => (
                <button
                  key={i}
                  className={`pdp-thumb ${activeImg === i ? 'active' : ''}`}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={src} alt={`${product.name} view ${i + 1}`} />
                </button>
              ))}
            </div>

            {/* Main image */}
            <div className="pdp-main-img">
              <img src={gallery[activeImg]} alt={product.name} />
              <div className="pdp-focus-label">In Focus: {product.category}</div>
            </div>
          </div>

          {/* ── Info panel ── */}
          <div className="pdp-info">

            {/* Header */}
            <div className="pdp-header">
              <span className="pdp-brand">{product.brand}</span>
              <h1 className="pdp-title">{product.name}</h1>
              <div className="pdp-price-row">
                <span className={product.oldPrice ? 'pdp-price-sale' : 'pdp-price'}>
                  KES {product.price.toLocaleString()}
                </span>
                {product.oldPrice && (
                  <span className="pdp-price-old">KES {product.oldPrice.toLocaleString()}</span>
                )}
                {product.badge && <span className="pdp-badge">{product.badge}</span>}
                <span className="pdp-color-label">{product.colorLabel}</span>
              </div>
            </div>

            {/* Size selector */}
            {product.sizes?.length > 0 && (
              <div className="pdp-selector">
                <div className="pdp-selector-header">
                  <span className="pdp-selector-label">Select Size</span>
                  <a href="#" className="pdp-size-guide">Size Guide</a>
                </div>
                <div className="pdp-size-grid">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      className={`pdp-size-btn ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color selector */}
            {product.colors?.length > 0 && (
              <div className="pdp-selector">
                <span className="pdp-selector-label">Select Colour</span>
                <div className="pdp-color-grid">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      className={`pdp-color-btn ${selectedColor === color ? 'active' : ''}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="pdp-ctas">
              <button
                className={`pdp-cta-primary ${added ? 'pdp-cta-added' : ''}`}
                onClick={handleAddToCart}
              >
                {added ? 'Added to Collection ✓' : 'Add to Collection'}
              </button>
              <button className="pdp-cta-secondary">
                <Heart size={15} />
                Add to Wishlist
              </button>
            </div>

            {/* Narrative */}
            <div className="pdp-narrative">
              <h3 className="pdp-narrative-heading">The Narrative</h3>
              <p className="pdp-narrative-body">{product.description}</p>
            </div>

            {/* Feature bullets */}
            {product.features?.length > 0 && (
              <ul className="pdp-features">
                {product.features.map((f, i) => (
                  <li key={i} className="pdp-feature-item">
                    <span className="pdp-feature-dot" />
                    {f}
                  </li>
                ))}
              </ul>
            )}

            {/* Trust bar */}
            <div className="pdp-trust">
              <div className="pdp-trust-item">
                <Truck size={18} />
                <span>Free Express Shipping</span>
              </div>
              <div className="pdp-trust-item">
                <RotateCcw size={18} />
                <span>30-Day Returns</span>
              </div>
              <div className="pdp-trust-item">
                <Shield size={18} />
                <span>Secure Checkout</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
