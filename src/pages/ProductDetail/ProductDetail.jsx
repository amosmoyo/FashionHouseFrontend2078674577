import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, Shield, Truck, RotateCcw } from 'lucide-react';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/Button';
import { api } from '../../services/api';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);

  useEffect(() => {
    api.getProductById(id).then(data => setProduct(data));
  }, [id]);

  if (!product) return <div className="loading">Loading details...</div>;

  return (
    <div className="product-detail-page">
      <Navbar />
      
      <main className="container">
        <div className="pdp-layout">
          {/* Gallery */}
          <section className="pdp-gallery">
            <div className="main-image layer-low">
              <img src={product.image} alt={product.name} />
            </div>
            <div className="thumbnail-strip">
              {[1, 2, 3].map(i => (
                <div key={i} className="thumb layer-high">
                  <img src={product.image} alt="Thumbnail" />
                </div>
              ))}
            </div>
          </section>

          {/* Product Info */}
          <section className="pdp-info">
            <div className="pdp-header">
              <span className="pdp-category">{product.category}</span>
              <h1 className="pdp-title">{product.name}</h1>
              <div className="pdp-rating">
                <div className="stars">
                  <Star size={16} fill="currentColor" />
                  <Star size={16} fill="currentColor" />
                  <Star size={16} fill="currentColor" />
                  <Star size={16} fill="currentColor" />
                  <Star size={16} />
                </div>
                <span>4.8 (120 reviews)</span>
              </div>
              <p className="pdp-price">KES {product.price.toLocaleString()}</p>
            </div>

            <div className="pdp-description">
              <p>{product.description}</p>
            </div>

            <div className="pdp-selectors">
              <div className="selector-group">
                <label>Select Size</label>
                <div className="options-grid">
                  {['S', 'M', 'L', 'XL'].map(size => (
                    <button 
                      key={size}
                      className={`option-btn ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="selector-group">
                <label>Select Color</label>
                <div className="options-grid colors">
                  {['Charcoal', 'Ivory', 'Midnight'].map(color => (
                    <button 
                      key={color}
                      className={`option-btn ${selectedColor === color ? 'active' : ''}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pdp-actions">
              <Button size="lg" className="add-to-cart">Add to Shopping Bag</Button>
              <Button variant="secondary" size="lg">Add to Wishlist</Button>
            </div>

            <div className="pdp-features">
              <div className="feature-item">
                <Truck size={20} />
                <span>Free Express Shipping</span>
              </div>
              <div className="feature-item">
                <RotateCcw size={20} />
                <span>30-Day Easy Returns</span>
              </div>
              <div className="feature-item">
                <Shield size={20} />
                <span>Secure Checkout</span>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
