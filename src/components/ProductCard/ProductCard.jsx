import React from 'react';
import { Link } from 'react-router-dom';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { id, name, price, category, image } = product;

  return (
    <div className="product-card">
      <Link to={`/product/${id}`} className="product-image-wrapper">
        <img src={image} alt={name} className="product-image" />
        <div className="product-overlay">
          <span className="view-product">View Details</span>
        </div>
      </Link>
      <div className="product-info">
        <span className="product-category">{category}</span>
        <h3 className="product-name">{name}</h3>
        <span className="product-price">KES {price.toLocaleString()}</span>
      </div>
    </div>
  );
};

export default ProductCard;
