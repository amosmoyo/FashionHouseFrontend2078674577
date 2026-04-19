import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import ProductCard from '../../components/ProductCard/ProductCard';
import { api } from '../../services/api';
import { categories } from '../../services/mockData';
import './Shop.css';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const currentCategory = searchParams.get('category') || 'All';

  useEffect(() => {
    setLoading(true);
    // Mimic real API filtering
    api.getProductsByCategory(currentCategory).then(data => {
      setProducts(data);
      setLoading(false);
    });
  }, [currentCategory]);

  const handleCategoryChange = (cat) => {
    setSearchParams({ category: cat });
  };

  return (
    <div className="shop-page">
      <Navbar />
      
      <main className="container">
        <header className="shop-header">
          <h1 className="shop-title">{currentCategory} Collection</h1>
          <p className="shop-count">{products.length} Products Found</p>
        </header>

        <div className="shop-layout">
          {/* Filters Sidebar */}
          <aside className="shop-sidebar">
            <div className="filter-group">
              <h3 className="filter-label">Categories</h3>
              <ul className="category-list">
                {categories.map(cat => (
                  <li key={cat}>
                    <button 
                      className={`category-btn ${currentCategory === cat ? 'active' : ''}`}
                      onClick={() => handleCategoryChange(cat)}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="filter-group">
              <h3 className="filter-label">Sort By</h3>
              <select className="sort-select">
                <option>Newest First</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </aside>

          {/* Product Grid */}
          <section className="shop-content">
            {loading ? (
              <div className="loading-state">Curating products...</div>
            ) : (
              <div className="product-grid">
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Shop;
