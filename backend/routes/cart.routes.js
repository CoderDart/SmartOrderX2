const express = require('express');
const { verifyToken } = require('../middleware/auth.middleware');

const router = express.Router();

// In-memory storage for carts (replace with database in production)
const carts = new Map();

// Get cart
router.get('/', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const cart = carts.get(userId) || { items: [], total: 0 };

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add item to cart
router.post('/items', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity, price } = req.body;

    if (!productId || !quantity || !price) {
      return res.status(400).json({ error: 'Product ID, quantity, and price required' });
    }

    let cart = carts.get(userId) || { items: [], total: 0 };

    // Check if item already in cart
    const existingItem = cart.items.find(item => item.productId === productId);

    if (existingItem) {
      existingItem.quantity += parseInt(quantity);
    } else {
      cart.items.push({
        productId,
        quantity: parseInt(quantity),
        price: parseFloat(price),
        addedAt: new Date()
      });
    }

    // Calculate total
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    carts.set(userId, cart);

    res.status(201).json({ message: 'Item added to cart', cart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update cart item quantity
router.put('/items/:productId', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!quantity) {
      return res.status(400).json({ error: 'Quantity required' });
    }

    let cart = carts.get(userId);
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const item = cart.items.find(item => item.productId === parseInt(productId));
    if (!item) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    item.quantity = parseInt(quantity);
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    carts.set(userId, cart);

    res.status(200).json({ message: 'Item updated', cart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove item from cart
router.delete('/items/:productId', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    let cart = carts.get(userId);
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    cart.items = cart.items.filter(item => item.productId !== parseInt(productId));
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    carts.set(userId, cart);

    res.status(200).json({ message: 'Item removed from cart', cart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clear cart
router.delete('/', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    carts.delete(userId);

    res.status(200).json({ message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
