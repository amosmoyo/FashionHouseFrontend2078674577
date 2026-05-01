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

  async getUsers({ page = 1, pageSize = 10, token }) {
    //console.log('getUsers token:', token);
    const response = await fetch(
      `${BASE_URL}/Users?page=${page}&pageSize=${pageSize}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return { success: false, data: [] };
    return { success: true, ...data };
  },

  async updateUserStatus({ userId, isActive, token }) {
    const response = await fetch(`${BASE_URL}/Users/${userId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(isActive),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') {
      return { success: false, message: data.message || 'Failed to update status.' };
    }
    return { success: true, message: data.message };
  },

  async searchUser({ field, value, token }) {
    const paramMap = { email: 'email', phone: 'phoneNumber', idNumber: 'idNumber' };
    const param = paramMap[field];
    const response = await fetch(
      `${BASE_URL}/Users/search?${param}=${encodeURIComponent(value)}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') {
      return { success: false, message: data.message || 'No user found.' };
    }
    return { success: true, user: data.data };
  },

  async adminRegister({ email, password, firstName, lastName, phoneNumber, idNumber, role, token }) {
    const body = { email, password, firstName, lastName, role };
    if (phoneNumber) body.phoneNumber = phoneNumber;
    if (idNumber) body.idNumber = idNumber;
    const response = await fetch(`${BASE_URL}/Auth/admin/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(body),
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
