import { useState, useEffect } from 'react';
import { ShoppingBag, User, Bell, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="navbar-brand">
        <Link to="/" className="brand-logo">Kuluu Fashion</Link>
      </div>

      <button
        className="mobile-menu-btn"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="Toggle menu"
      >
        {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      <ul className={`nav-links ${isMobileMenuOpen ? 'open' : ''}`}>
        <li><Link to="/shop?category=new" onClick={() => setIsMobileMenuOpen(false)}>New Arrivals</Link></li>
        <li><Link to="/shop" onClick={() => setIsMobileMenuOpen(false)}>Collections</Link></li>
        <li><Link to="/shop?category=sustainability" onClick={() => setIsMobileMenuOpen(false)}>Sustainability</Link></li>
        <li><Link to="/shop?category=shoes" onClick={() => setIsMobileMenuOpen(false)}>Footwear</Link></li>
        <li><Link to="/shop?category=about" onClick={() => setIsMobileMenuOpen(false)}>About</Link></li>
      </ul>

      <div className="navbar-actions">
        <button className="nav-icon-btn" aria-label="Cart">
          <ShoppingBag size={20} />
        </button>
        <button className="nav-icon-btn" aria-label="Notifications">
          <Bell size={20} />
        </button>
        <Link to={isAuthenticated ? '/dashboard' : '/login'} className="nav-icon-btn" aria-label="Account">
          <User size={20} />
        </Link>
      </div>

      {isMobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => setIsMobileMenuOpen(false)} />
      )}
    </nav>
  );
};

export default Navbar;
