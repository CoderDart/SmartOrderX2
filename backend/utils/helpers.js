// Utility functions for the API

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate password strength
const isValidPassword = (password) => {
  // Minimum 6 characters
  return password && password.length >= 6;
};

// Format currency
const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

// Generate order confirmation message
const generateOrderConfirmation = (order) => {
  return {
    orderId: order.orderId,
    total: formatCurrency(order.total),
    itemCount: order.items.length,
    createdAt: order.createdAt.toLocaleString(),
    estimatedDelivery: new Date(order.createdAt.getTime() + 5 * 24 * 60 * 60 * 1000)
  };
};

// Calculate order totals
const calculateOrderTotal = (items) => {
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
};

// Paginate results
const paginate = (items, page = 1, limit = 10) => {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  return {
    data: items.slice(startIndex, endIndex),
    pagination: {
      total: items.length,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(items.length / limit)
    }
  };
};

// Generate random order ID
const generateOrderId = () => {
  return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

module.exports = {
  isValidEmail,
  isValidPassword,
  formatCurrency,
  generateOrderConfirmation,
  calculateOrderTotal,
  paginate,
  generateOrderId
};
