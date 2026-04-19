import React, { useState } from 'react';
import { LayoutDashboard, ShoppingBag, Users, Settings, LogOut, Package } from 'lucide-react';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/Button';
import './Dashboard.css';

const Dashboard = () => {
  // role could be 'admin', 'seller', 'customer'
  const [role, setRole] = useState('seller'); 

  const sidebarItems = {
    customer: [
      { icon: <LayoutDashboard size={20} />, label: "Overview", active: true },
      { icon: <ShoppingBag size={20} />, label: "My Orders" },
      { icon: <Settings size={20} />, label: "Profile" },
    ],
    seller: [
      { icon: <LayoutDashboard size={20} />, label: "Analytics", active: true },
      { icon: <Package size={20} />, label: "My Products" },
      { icon: <ShoppingBag size={20} />, label: "Sales Log" },
      { icon: <Settings size={20} />, label: "Shop Settings" },
    ],
    admin: [
      { icon: <LayoutDashboard size={20} />, label: "Global Stats", active: true },
      { icon: <Users size={20} />, label: "User Management" },
      { icon: <Package size={20} />, label: "Global Inventory" },
      { icon: <Settings size={20} />, label: "System Config" },
    ]
  };

  return (
    <div className="dashboard-page">
      <Navbar />
      
      <main className="dashboard-container container">
        <aside className="dashboard-sidebar layer-low">
          <div className="sidebar-header">
            <h2 className="role-label">{role} Portal</h2>
          </div>
          
          <nav className="sidebar-nav">
            {sidebarItems[role].map((item, idx) => (
              <button key={idx} className={`sidebar-btn ${item.active ? 'active' : ''}`}>
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <button className="sidebar-btn logout">
              <LogOut size={20} />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        <section className="dashboard-content">
          <header className="content-header">
            <h1>Good morning, Eunike</h1>
            <div className="role-switcher">
              <button onClick={() => setRole('customer')}>Customer</button>
              <button onClick={() => setRole('seller')}>Seller</button>
              <button onClick={() => setRole('admin')}>Admin</button>
            </div>
          </header>

          <div className="stats-grid">
            <div className="stat-card layer-high">
              <span>Total {role === 'customer' ? 'Spent' : 'Revenue'}</span>
              <strong>KES 450,000</strong>
            </div>
            <div className="stat-card layer-high">
              <span>{role === 'customer' ? 'Total Orders' : 'Active Listings'}</span>
              <strong>12</strong>
            </div>
            <div className="stat-card layer-high">
              <span>Saved Items</span>
              <strong>24</strong>
            </div>
          </div>

          <div className="recent-activity layer-low">
            <h3>Recent Activity</h3>
            <div className="activity-placeholder">
              <p>No new updates in the last 24 hours.</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
