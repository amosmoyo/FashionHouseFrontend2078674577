import { products } from './mockData';

const BASE_URL = 'http://192.168.8.99:32622/FashionHouseBackend/api';

export const authApi = {
  async register({ email, password, firstName, lastName }) {
    const response = await fetch(`${BASE_URL}/Auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, firstName, lastName }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errors = Array.isArray(data) ? data.map(e => e.description) : [data.message || 'Registration failed'];
      return { success: false, errors };
    }
    return { success: true, message: data.message };
  },

  async login({ email, password }) {
    const response = await fetch(`${BASE_URL}/Auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: data.message || 'Invalid credentials' };
    }
    return { success: true, token: data.token, expiration: data.expiration };
  },
};

// Simulated API calls
export const api = {
  getProducts: () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(products), 500);
    });
  },
  
  getProductById: (id) => {
    return new Promise((resolve) => {
      const product = products.find(p => p.id === parseInt(id));
      setTimeout(() => resolve(product), 300);
    });
  },
  
  getProductsByCategory: (category) => {
    return new Promise((resolve) => {
      const filtered = category === 'All' 
        ? products 
        : products.filter(p => p.category === category);
      setTimeout(() => resolve(filtered), 400);
    });
  }
};
