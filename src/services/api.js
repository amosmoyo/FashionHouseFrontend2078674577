import { products } from './mockData';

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
