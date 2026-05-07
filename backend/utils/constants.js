// Application constants

const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  RETURNED: 'returned'
};

const PRODUCT_CATEGORIES = [
  'Bearings',
  'CNC Parts',
  'Fasteners',
  'Gears',
  'Shafts',
  'Motors',
  'Connectors',
  'Accessories'
];

const PAYMENT_METHODS = {
  CREDIT_CARD: 'credit_card',
  DEBIT_CARD: 'debit_card',
  BANK_TRANSFER: 'bank_transfer',
  PAYPAL: 'paypal',
  CRYPTO: 'cryptocurrency'
};

const ERROR_MESSAGES = {
  INVALID_EMAIL: 'Invalid email format',
  INVALID_PASSWORD: 'Password must be at least 6 characters',
  USER_EXISTS: 'User already exists',
  INVALID_CREDENTIALS: 'Invalid email or password',
  UNAUTHORIZED: 'Unauthorized access',
  NOT_FOUND: 'Resource not found',
  INVALID_REQUEST: 'Invalid request data',
  SERVER_ERROR: 'Internal server error'
};

const SUCCESS_MESSAGES = {
  REGISTRATION_SUCCESS: 'User registered successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  ORDER_CREATED: 'Order created successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  ITEM_ADDED: 'Item added to cart'
};

module.exports = {
  ORDER_STATUS,
  PRODUCT_CATEGORIES,
  PAYMENT_METHODS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES
};
