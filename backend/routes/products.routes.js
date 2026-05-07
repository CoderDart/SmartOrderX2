const express = require('express');
const supabase = require('../config/supabase');
const { optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// Sample products data (will be replaced by database queries)
const SAMPLE_PRODUCTS = [
  {
    id: 1,
    category: 'Bearings',
    sku: 'SKU-001',
    name: 'Ball Bearing 6203',
    price: 15.50,
    stock: 150,
    description: 'High-precision ball bearing for industrial applications'
  },
  {
    id: 2,
    category: 'CNC Parts',
    sku: 'SKU-002',
    name: 'Aluminum Block',
    price: 45.00,
    stock: 80,
    description: 'CNC-machined aluminum component'
  },
  {
    id: 3,
    category: 'Fasteners',
    sku: 'SKU-003',
    name: 'M8 Bolt (25mm)',
    price: 2.50,
    stock: 500,
    description: 'Grade 8.8 steel bolt with zinc plating'
  },
  {
    id: 4,
    category: 'Gears',
    sku: 'SKU-004',
    name: 'Spur Gear 20T',
    price: 35.00,
    stock: 60,
    description: 'Precision-cut spur gear with 20 teeth'
  },
  {
    id: 5,
    category: 'Shafts',
    sku: 'SKU-005',
    name: 'Stainless Steel Shaft',
    price: 28.75,
    stock: 120,
    description: '8mm diameter stainless steel shaft'
  }
];

// Get all products with filtering
router.get('/', optionalAuth, (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    let filtered = [...SAMPLE_PRODUCTS];

    // Filter by category
    if (category) {
      filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    // Search by SKU or name
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.sku.toLowerCase().includes(searchLower) ||
        p.name.toLowerCase().includes(searchLower)
      );
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedResults = filtered.slice(startIndex, startIndex + limitNum);

    res.status(200).json({
      total: filtered.length,
      page: pageNum,
      limit: limitNum,
      products: paginatedResults
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single product
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const product = SAMPLE_PRODUCTS.find(p => p.id === parseInt(req.params.id));

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get categories
router.get('/categories/list', (req, res) => {
  try {
    const categories = [...new Set(SAMPLE_PRODUCTS.map(p => p.category))];
    res.status(200).json({ categories });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check product availability
router.get('/:id/availability', optionalAuth, (req, res) => {
  try {
    const product = SAMPLE_PRODUCTS.find(p => p.id === parseInt(req.params.id));

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({
      id: product.id,
      sku: product.sku,
      inStock: product.stock > 0,
      availableQuantity: product.stock
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
