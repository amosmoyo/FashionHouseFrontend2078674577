import { useState } from 'react';
import { Globe, Mail, MessageCircle, ArrowRight } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  const [email, setEmail] = useState('');

  return (
    <footer className="footer">
      <div className="footer-main">
        {/* Brand */}
        <div className="footer-brand">
          <div className="footer-logo">Kuluu Fashion</div>
          <p className="footer-tagline">
            Elevating the African luxury experience through intentional design and unparalleled craftsmanship.
          </p>
          <div className="footer-socials">
            <a href="#" aria-label="Website"><Globe size={20} /></a>
            <a href="#" aria-label="Email"><Mail size={20} /></a>
            <a href="#" aria-label="Chat"><MessageCircle size={20} /></a>
          </div>
        </div>

        {/* Shop links */}
        <div className="footer-col">
          <h4 className="footer-col-heading">Shop</h4>
          <ul>
            <li><a href="#">New Arrivals</a></li>
            <li><a href="#">Collections</a></li>
            <li><a href="#">Footwear</a></li>
            <li><a href="#">Accessories</a></li>
          </ul>
        </div>

        {/* Service links */}
        <div className="footer-col">
          <h4 className="footer-col-heading">Service</h4>
          <ul>
            <li><a href="#">Shipping &amp; Returns</a></li>
            <li><a href="#">Size Guide</a></li>
            <li><a href="#">Sustainability</a></li>
            <li><a href="#">Contact</a></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="footer-col footer-newsletter">
          <h4 className="footer-col-heading">Newsletter</h4>
          <p className="footer-newsletter-copy">
            Join the inner circle for early access and seasonal curations.
          </p>
          <div className="footer-newsletter-input">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              aria-label="Newsletter email"
            />
            <button aria-label="Subscribe">
              <ArrowRight size={18} />
            </button>
          </div>
          <div className="footer-brand-url">
            <span className="footer-brand-url-label">Official Brand URL</span>
            <span className="footer-brand-url-value">kuluu-fashionhouse.ke.com</span>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        <p>&copy; 2026 Kuluu Fashion. All Rights Reserved.</p>
        <div className="footer-cities">
          <span>Nairobi</span>
          <span>London</span>
          <span>Paris</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
