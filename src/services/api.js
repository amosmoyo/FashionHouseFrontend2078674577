import { products } from './mockData';

export const BASE_URL = 'http://localhost:32622/FashionHouseBackend/api';

/* ── 401 interception ── */
let _onUnauthorized = null;
export function setUnauthorizedHandler(fn) { _onUnauthorized = fn; }

async function apiFetch(url, options = {}) {
  const response = await fetch(url, options);
  if (response.status === 401) {
    if (_onUnauthorized) _onUnauthorized();
    return response;
  }
  return response;
}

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
    return { success: true, token: data.token, expiration: data.expiration, refreshToken: data.refreshToken, isFirstLogin: data.isFirstLogin ?? false };
  },

  async refreshToken({ token, refreshToken }) {
    const response = await fetch(`${BASE_URL}/Auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ refreshToken }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') {
      return { success: false };
    }
    return {
      success: true,
      token: data.data.token,
      expiration: data.data.expiration,
      refreshToken: data.data.refreshToken,
    };
  },

  async revokeToken({ token, refreshToken }) {
    // Fire-and-forget — don't block logout on this
    fetch(`${BASE_URL}/Auth/revoke-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ refreshToken }),
    }).catch(() => { });
  },

  async getUsers({ page = 1, pageSize = 10, token }) {
    const response = await apiFetch(
      `${BASE_URL}/Users?page=${page}&pageSize=${pageSize}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return { success: false, data: [] };
    return { success: true, ...data };
  },

  async updateUserStatus({ userId, isActive, token }) {
    const response = await apiFetch(`${BASE_URL}/Users/${userId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(isActive),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, message: data.message || 'Failed to update status.' };
    return { success: true, message: data.message };
  },

  async searchUser({ field, value, token }) {
    const paramMap = { email: 'email', phone: 'phoneNumber', idNumber: 'idNumber' };
    const param = paramMap[field];
    const response = await apiFetch(
      `${BASE_URL}/Users/search?${param}=${encodeURIComponent(value)}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, message: data.message || 'No user found.' };
    return { success: true, user: data.data };
  },

  async getSellerProducts({ page = 1, pageSize = 10, token }) {
    const response = await apiFetch(
      `${BASE_URL}/seller/products?page=${page}&pageSize=${pageSize}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, ...data.data };
  },

  async createSellerProduct({ name, categoryId, description, price, discountPrice, isFeatured, isPublished, imageUrls, variants, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name, categoryId, description, price, discountPrice, isFeatured, isPublished, imageUrls, variants }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to create product.' };
    return { success: true, id: data.data.id };
  },

  async updateSellerProduct({ id, name, categoryId, description, price, discountPrice, isFeatured, isPublished, imageUrls, variants, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name, categoryId, description, price, discountPrice, isFeatured, isPublished, imageUrls, variants }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to update product.' };
    return { success: true, message: data.message };
  },

  async deleteSellerProduct({ id, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to delete product.' };
    return { success: true, message: data.message };
  },

  async toggleSellerProductStatus({ id, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/products/${id}/status`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to toggle status.' };
    return { success: true, isPublished: data.data.isPublished };
  },

  async toggleSellerProductFeatured({ id, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/products/${id}/featured`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to toggle featured.' };
    return { success: true, isFeatured: data.data.isFeatured };
  },

  async getSellerDashboardSummary({ token }) {
    const response = await apiFetch(`${BASE_URL}/seller/dashboard/summary`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false };
    return { success: true, ...data.data };
  },

  async getSellerRevenueReport({ from, to, token }) {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to)   params.set('to', to);
    const response = await apiFetch(`${BASE_URL}/seller/reports/revenue?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, data: data.data };
  },

  async getSellerOrdersByStatus({ token }) {
    const response = await apiFetch(`${BASE_URL}/seller/reports/orders-by-status`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false };
    return { success: true, ...data.data };
  },

  async getSellerTopProducts({ limit = 5, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/reports/top-products?limit=${limit}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, data: data.data };
  },

  async getSellerOrders({ page = 1, pageSize = 10, status, from, to, search, token }) {
    const params = new URLSearchParams({ page, pageSize });
    if (status !== undefined && status !== '') params.set('status', status);
    if (from)   params.set('from', from);
    if (to)     params.set('to', to);
    if (search) params.set('search', search);
    const response = await apiFetch(`${BASE_URL}/seller/orders?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, ...data.data };
  },

  async getSellerOrderById({ id, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/orders/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false };
    return { success: true, order: data.data };
  },

  async createSellerOrder({ buyerName, buyerPhone, buyerEmail, deliveryAddress, items, paymentMethod, mpesaReceiptNo, amountPaid, notes, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ buyerName, buyerPhone, buyerEmail, deliveryAddress, items, paymentMethod, mpesaReceiptNo, amountPaid, notes }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to create order.' };
    return { success: true, id: data.data.id };
  },

  async updateSellerOrderStatus({ id, status, trackingNumber, token }) {
    const body = { status };
    if (trackingNumber) body.trackingNumber = trackingNumber;
    const response = await apiFetch(`${BASE_URL}/seller/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to update status.' };
    return { success: true };
  },

  async getSellerInventory({ page = 1, pageSize = 50, token }) {
    const response = await apiFetch(
      `${BASE_URL}/seller/inventory?page=${page}&pageSize=${pageSize}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, ...data.data };
  },

  async updateVariantQty({ variantId, quantity, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/inventory/${variantId}/qty`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ quantity }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to update stock.' };
    return { success: true };
  },

  async getSellerProfile({ token }) {
    const response = await apiFetch(`${BASE_URL}/seller/profile`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false };
    return { success: true, ...data.data };
  },

  async forceChangePassword({ token, currentPassword, newPassword }) {
    const response = await apiFetch(`${BASE_URL}/Auth/force-change-password`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to change password.' };
    return { success: true };
  },

  async changeSellerPassword({ token, currentPassword, newPassword, confirmPassword }) {
    const response = await apiFetch(`${BASE_URL}/seller/profile/change-password`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to change password.' };
    return { success: true, message: data.message };
  },

  async getBooksSummary({ period, from, to, token }) {
    const params = new URLSearchParams({ period });
    if (from) params.set('from', from);
    if (to)   params.set('to', to);
    const response = await apiFetch(`${BASE_URL}/seller/books/summary?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false };
    return { success: true, ...data.data };
  },

  async getBooksEntriesPrev({ period, token }) {
    const prev = period === 'month' ? 'lastmonth' : period === 'week' ? 'lastweek' : 'lastmonth';
    const params = new URLSearchParams({ period: prev });
    const response = await apiFetch(`${BASE_URL}/seller/books/summary?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false };
    return { success: true, ...data.data };
  },

  async getBooksEntries({ period, from, to, type, category, page = 1, pageSize = 20, token }) {
    const params = new URLSearchParams({ period, page, pageSize });
    if (from)     params.set('from', from);
    if (to)       params.set('to', to);
    if (type !== undefined && type !== '') params.set('type', type);
    if (category) params.set('category', category);
    const response = await apiFetch(`${BASE_URL}/seller/books/entries?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, ...data.data };
  },

  async createBooksExpense({ description, amount, category, entryDate, paymentMethod, receiptNo, token }) {
    const body = { description, amount, category, entryDate, paymentMethod };
    if (receiptNo) body.receiptNo = receiptNo;
    const response = await apiFetch(`${BASE_URL}/seller/books/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to save expense.' };
    return { success: true, entry: data.data };
  },

  async updateBooksExpense({ id, description, amount, category, entryDate, paymentMethod, receiptNo, token }) {
    const body = { description, amount, category, entryDate, paymentMethod };
    if (receiptNo) body.receiptNo = receiptNo;
    const response = await apiFetch(`${BASE_URL}/seller/books/expenses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, error: data.message || 'Failed to update expense.' };
    return { success: true, entry: data.data };
  },

  async deleteBooksExpense({ id, token }) {
    const response = await apiFetch(`${BASE_URL}/seller/books/expenses/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (response.status === 204) return { success: true };
    const data = await response.json().catch(() => ({}));
    return { success: false, error: data.message || 'Failed to delete expense.' };
  },

  async adminRegister({ email, password, firstName, lastName, phoneNumber, idNumber, role, token }) {
    const body = { email, password, firstName, lastName, role };
    if (phoneNumber) body.phoneNumber = phoneNumber;
    if (idNumber) body.idNumber = idNumber;
    const response = await apiFetch(`${BASE_URL}/Auth/admin/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errors = Array.isArray(data) ? data.map(e => e.description) : [data.message || 'Registration failed'];
      return { success: false, errors };
    }
    return { success: true, message: data.message };
  },

  async getPasswordResetRequests({ page = 1, pageSize = 10, status, token }) {
    const params = new URLSearchParams({ page, pageSize });
    if (status !== undefined && status !== null) params.set('status', status);
    const response = await apiFetch(
      `${BASE_URL}/admin/password-reset-requests?${params}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, ...data.data };
  },

  async approvePasswordResetRequest({ id, token }) {
    const response = await apiFetch(`${BASE_URL}/admin/password-reset-requests/${id}/approve`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, message: data.message || 'Failed to approve request.' };
    return { success: true, message: data.message };
  },

  async denyPasswordResetRequest({ id, token }) {
    const response = await apiFetch(`${BASE_URL}/admin/password-reset-requests/${id}/deny`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, message: data.message || 'Failed to deny request.' };
    return { success: true, message: data.message };
  },

  async getPasswordResetStats({ token }) {
    const response = await apiFetch(`${BASE_URL}/admin/password-reset-requests/stats`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false };
    return { success: true, ...data.data };
  },

  async getActiveSellerStats({ period = 'monthly', token }) {
    const response = await apiFetch(`${BASE_URL}/admin/stats/active-sellers?period=${period}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, data: data.data };
  },

  async getActiveCustomerStats({ period = 'monthly', token }) {
    const response = await apiFetch(`${BASE_URL}/admin/stats/active-customers?period=${period}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, data: data.data };
  },

  async getDashboard({ token }) {
    const response = await apiFetch(`${BASE_URL}/admin/dashboard`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false };
    return { success: true, ...data.data };
  },

  async getAllLogs({ page = 1, pageSize = 50, token }) {
    const params = new URLSearchParams({ page, pageSize });
    const response = await apiFetch(`${BASE_URL}/admin/logs/all?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [], total: 0 };
    return { success: true, data: data.data.data, total: data.data.total, page: data.data.page, pageSize: data.data.pageSize };
  },

  async getSecurityLogs({ token }) {
    const response = await apiFetch(`${BASE_URL}/admin/logs/security`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, data: data.data };
  },

  async getCustomerSessions({ token }) {
    const response = await apiFetch(`${BASE_URL}/admin/logs/customer-sessions`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, data: data.data };
  },

  async getSellerSessions({ token }) {
    const response = await apiFetch(`${BASE_URL}/admin/logs/seller-sessions`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, data: [] };
    return { success: true, data: data.data };
  },

  async getOnlineCount({ token }) {
    const response = await apiFetch(`${BASE_URL}/admin/logs/online-count`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.status !== '000') return { success: false, sellers: 0, customers: 0 };
    return { success: true, sellers: data.data.sellers, customers: data.data.customers };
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
