# Frontend Integration Guide

## 🔗 Connecting Your Frontend to the Backend

This guide explains how to update your frontend code to use the new Node.js backend API.

## 1. Update API Base URL

Create a config file for API endpoints:

### File: `frontend/config/api.js`

```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
  // Auth
  AUTH_REGISTER: `${API_BASE_URL}/auth/register`,
  AUTH_LOGIN: `${API_BASE_URL}/auth/login`,
  AUTH_LOGOUT: `${API_BASE_URL}/auth/logout`,
  AUTH_VERIFY: `${API_BASE_URL}/auth/verify`,
  
  // Products
  PRODUCTS: `${API_BASE_URL}/products`,
  PRODUCT_DETAIL: (id) => `${API_BASE_URL}/products/${id}`,
  PRODUCT_AVAILABILITY: (id) => `${API_BASE_URL}/products/${id}/availability`,
  CATEGORIES: `${API_BASE_URL}/products/categories/list`,
  
  // Cart
  CART: `${API_BASE_URL}/cart`,
  CART_ADD: `${API_BASE_URL}/cart/items`,
  CART_UPDATE: (productId) => `${API_BASE_URL}/cart/items/${productId}`,
  CART_DELETE: (productId) => `${API_BASE_URL}/cart/items/${productId}`,
  
  // Orders
  ORDERS: `${API_BASE_URL}/orders`,
  ORDER_DETAIL: (orderId) => `${API_BASE_URL}/orders/${orderId}`,
  ORDER_STATUS: (orderId) => `${API_BASE_URL}/orders/${orderId}/status`,
  ORDER_CANCEL: (orderId) => `${API_BASE_URL}/orders/${orderId}/cancel`,
  
  // AI Chat
  CHAT_START: `${API_BASE_URL}/ai/chat/sessions`,
  CHAT_MESSAGE: (sessionId) => `${API_BASE_URL}/ai/chat/sessions/${sessionId}/messages`,
  CHAT_HISTORY: (sessionId) => `${API_BASE_URL}/ai/chat/sessions/${sessionId}`,
  CHAT_LIST: `${API_BASE_URL}/ai/chat/sessions`,
  
  // User
  USER_PROFILE: `${API_BASE_URL}/user/profile`,
  USER_PREFERENCES: `${API_BASE_URL}/user/preferences`,
};

export default API_ENDPOINTS;
```

## 2. Update Authentication

### Before (Supabase only):
```javascript
// signin.js
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password
});
```

### After (With Backend):
```javascript
// signin.js
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

const { user, session } = await response.json();
localStorage.setItem('token', session.access_token);
localStorage.setItem('user', JSON.stringify(user));
```

## 3. Update Products Page

### Before (Hardcoded):
```javascript
// products.js
const SAMPLE_PRODUCTS = [
  { id: 1, name: 'Ball Bearing', price: 15.50 },
  // ...
];
```

### After (API Call):
```javascript
// products.js
async function loadProducts(category = null) {
  const url = new URL('http://localhost:5000/api/products');
  if (category) url.searchParams.set('category', category);
  
  const response = await fetch(url);
  const { products } = await response.json();
  displayProducts(products);
}

// Get categories
async function loadCategories() {
  const response = await fetch('http://localhost:5000/api/products/categories/list');
  const { categories } = await response.json();
  displayCategories(categories);
}
```

## 4. Update Cart Operations

### Example: Add to Cart
```javascript
// products.js
async function addToCart(productId, quantity, price) {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:5000/api/cart/items', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ productId, quantity, price })
  });
  
  const { cart } = await response.json();
  updateCartUI(cart);
}
```

## 5. Update Orders

### Create Order:
```javascript
async function createOrder(items, shippingAddress) {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:5000/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      items,
      shippingAddress,
      paymentMethod: 'credit_card'
    })
  });
  
  const { order } = await response.json();
  window.location.href = '/dashboard';
}
```

### View Orders (Dashboard):
```javascript
async function loadUserOrders() {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:5000/api/orders', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const { orders } = await response.json();
  displayOrders(orders);
}
```

## 6. Update AI Chat

```javascript
async function startChatSession() {
  const response = await fetch('http://localhost:5000/api/ai/chat/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  
  const { session } = await response.json();
  return session.sessionId;
}

async function sendMessage(sessionId, message) {
  const response = await fetch(
    `http://localhost:5000/api/ai/chat/sessions/${sessionId}/messages`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    }
  );
  
  const { session } = await response.json();
  displayChat(session.messages);
}
```

## 7. Update User Profile

### In Dashboard:
```javascript
async function loadUserProfile() {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:5000/api/user/profile', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const profile = await response.json();
  displayProfile(profile);
}

async function updatePreferences(preferences) {
  const token = localStorage.getItem('token');
  
  await fetch('http://localhost:5000/api/user/preferences', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(preferences)
  });
}
```

## 8. Create Helper Function for API Calls

```javascript
// utils/api.js
export async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  };
  
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(endpoint, config);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API Error');
  }
  
  return response.json();
}

// Usage:
const products = await apiCall('http://localhost:5000/api/products');
const orders = await apiCall('http://localhost:5000/api/orders');
```

## 9. Environment Configuration

### Create `.env` file in frontend:
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_anon_key
```

### For production:
```
REACT_APP_API_URL=https://api.yourproductionurl.com
```

## 10. Update Navigation Based on Auth

```javascript
function Navbar() {
  const token = localStorage.getItem('token');
  
  return (
    <nav>
      {token ? (
        <>
          <a href="/dashboard">Dashboard</a>
          <a href="/products">Products</a>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <>
          <a href="/signin">Sign In</a>
          <a href="/signup">Sign Up</a>
        </>
      )}
    </nav>
  );
}
```

## 11. Error Handling

```javascript
async function safeApiCall(url, options = {}) {
  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      if (response.status === 401) {
        // Redirect to login
        window.location.href = '/signin';
      }
      throw new Error(`HTTP Error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    showErrorMessage(error.message);
    throw error;
  }
}
```

## 12. Testing Integration

1. **Start Backend**
   ```bash
   cd backend
   npm run dev
   ```

2. **Test API**
   ```bash
   curl http://localhost:5000/api/health
   ```

3. **Update Frontend URLs**
   - Change all hardcoded data to API calls
   - Test each feature

4. **Verify Flows**
   - ✅ Registration/Login
   - ✅ Browse Products
   - ✅ Add to Cart
   - ✅ Create Order
   - ✅ Chat

## 13. Full Example: Products Page

```html
<!-- products.html -->
<button onclick="filterByCategory('Bearings')">Bearings</button>
<div id="products-container"></div>

<script>
async function filterByCategory(category) {
  const url = new URL('http://localhost:5000/api/products');
  url.searchParams.set('category', category);
  
  try {
    const response = await fetch(url);
    const { products } = await response.json();
    
    const html = products.map(p => `
      <div class="product-card">
        <h3>${p.name}</h3>
        <p>SKU: ${p.sku}</p>
        <p>Price: $${p.price}</p>
        <button onclick="addToCart(${p.id}, 1, ${p.price})">
          Add to Cart
        </button>
      </div>
    `).join('');
    
    document.getElementById('products-container').innerHTML = html;
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

async function addToCart(productId, quantity, price) {
  const token = localStorage.getItem('token');
  
  if (!token) {
    alert('Please sign in first');
    window.location.href = '/signin.html';
    return;
  }
  
  const response = await fetch('http://localhost:5000/api/cart/items', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ productId, quantity, price })
  });
  
  if (response.ok) {
    alert('Item added to cart!');
  } else {
    alert('Error adding item to cart');
  }
}

// Load categories on page load
loadCategories();
filterByCategory('Bearings');
</script>
```

## ✅ Checklist

- [ ] Backend running on port 5000
- [ ] Database schema created in Supabase
- [ ] Frontend API URLs updated
- [ ] Authentication working
- [ ] Products loading from API
- [ ] Cart operations working
- [ ] Orders creating successfully
- [ ] User profile accessible
- [ ] Error handling in place
- [ ] CORS configured correctly

## 🚀 Next Steps

1. Update all frontend files to use API endpoints
2. Test each endpoint with `client.http`
3. Set up payment processing
4. Deploy backend to production
5. Update frontend to use production API URL

---

**Happy integrating!** 🎉
