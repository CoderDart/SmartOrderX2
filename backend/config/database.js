// Sample MongoDB connection (optional if using MongoDB instead of Supabase)
// For now, using Supabase as the primary database

const supabase = require('./supabase');

// Database models/tables structure
const TABLES = {
  users: 'users',
  products: 'products',
  cart: 'cart',
  orders: 'orders',
  order_items: 'order_items',
  categories: 'categories'
};

// Helper to safely query database
const query = async (table, operation = 'SELECT', data = null) => {
  try {
    if (operation === 'SELECT') {
      return await supabase.from(table).select();
    }
    if (operation === 'INSERT') {
      return await supabase.from(table).insert(data);
    }
    if (operation === 'UPDATE') {
      return await supabase.from(table).update(data);
    }
    if (operation === 'DELETE') {
      return await supabase.from(table).delete();
    }
  } catch (error) {
    console.error(`Database error in ${table}:`, error);
    throw error;
  }
};

module.exports = {
  supabase,
  TABLES,
  query
};
