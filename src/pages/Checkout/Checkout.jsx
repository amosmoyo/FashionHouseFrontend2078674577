import React from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import { products } from '../../services/mockData';
import './Checkout.css';

const Checkout = () => {
  const cartItems = products.slice(0, 2);
  const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
  const shipping = 500;
  const total = subtotal + shipping;

  return (
    <div className="checkout-page">
      <Navbar />
      
      <main className="container">
        <h1 className="checkout-title">Checkout</h1>
        
        <div className="checkout-layout">
          {/* Form */}
          <section className="checkout-form-section">
            <div className="checkout-step">
              <h2 className="step-title">1. Shipping Address</h2>
              <div className="form-grid">
                <Input label="Full Name" placeholder="Eunike Designer" />
                <Input label="Phone Number" placeholder="+254 700 000 000" />
                <Input label="Address" placeholder="Street, Apartment, etc." className="full-width" />
                <Input label="City" placeholder="Nairobi" />
                <Input label="Postal Code" placeholder="00100" />
              </div>
            </div>

            <div className="checkout-step">
              <h2 className="step-title">2. Payment Method</h2>
              <div className="payment-options">
                <div className="payment-card active layer-high">
                  <div className="payment-info">
                    <strong>M-Pesa</strong>
                    <span>Pay with mobile money</span>
                  </div>
                  <div className="dot active"></div>
                </div>
                <div className="payment-card layer-low">
                  <div className="payment-info">
                    <strong>Credit Card</strong>
                    <span>Visa, Mastercard</span>
                  </div>
                  <div className="dot"></div>
                </div>
              </div>
            </div>

            <Button size="lg" className="complete-btn">Complete Order</Button>
          </section>

          {/* Summary Sidebar */}
          <aside className="order-summary-sidebar">
            <div className="summary-card layer-low">
              <h2 className="summary-title">Order Summary</h2>
              
              <div className="cart-items-summary">
                {cartItems.map(item => (
                  <div key={item.id} className="summary-item">
                    <img src={item.image} alt={item.name} />
                    <div className="summary-item-info">
                      <h3>{item.name}</h3>
                      <span>Qty: 1</span>
                      <strong>KES {item.price.toLocaleString()}</strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="summary-totals">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>KES {subtotal.toLocaleString()}</span>
                </div>
                <div className="total-row">
                  <span>Shipping</span>
                  <span>KES {shipping.toLocaleString()}</span>
                </div>
                <div className="total-row grand-total">
                  <span>Total</span>
                  <span>KES {total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
