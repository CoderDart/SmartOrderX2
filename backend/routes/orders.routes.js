const express = require('express');
const { verifyToken } = require('../middleware/auth.middleware');

const router = express.Router();

// In-memory storage for orders (replace with database in production)
const orders = new Map();
let orderIdCounter = 1;

// Create new order
router.post('/', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order items required' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ error: 'Shipping address required' });
    }

    const orderId = `ORD-${orderIdCounter++}-${Date.now()}`;
    const orderTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const newOrder = {
      orderId,
      userId,
      items,
      shippingAddress,
      paymentMethod: paymentMethod || 'credit_card',
      status: 'pending',
      total: orderTotal,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    if (!orders.has(userId)) {
      orders.set(userId, []);
    }
    orders.get(userId).push(newOrder);

    res.status(201).json({
      message: 'Order created successfully',
      order: newOrder
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's orders
router.get('/', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const userOrders = orders.get(userId) || [];

    res.status(200).json({
      total: userOrders.length,
      orders: userOrders
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single order
router.get('/:orderId', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;

    const userOrders = orders.get(userId) || [];
    const order = userOrders.find(o => o.orderId === orderId);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.put('/:orderId/status', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status required' });
    }

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const userOrders = orders.get(userId);
    if (!userOrders) {
      return res.status(404).json({ error: 'No orders found' });
    }

    const order = userOrders.find(o => o.orderId === orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.status = status;
    order.updatedAt = new Date();

    res.status(200).json({
      message: 'Order status updated',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel order
router.post('/:orderId/cancel', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;

    const userOrders = orders.get(userId);
    if (!userOrders) {
      return res.status(404).json({ error: 'No orders found' });
    }

    const order = userOrders.find(o => o.orderId === orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({ error: 'Cannot cancel order in current status' });
    }

    order.status = 'cancelled';
    order.updatedAt = new Date();

    res.status(200).json({
      message: 'Order cancelled',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
