const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

// Verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify with Supabase
    const { data, error } = await supabase.auth.getUser(token);
    
    if (error || !data.user) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    req.user = data.user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token verification failed' });
  }
};

// Check if user is authenticated (optional)
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (token) {
      const { data } = await supabase.auth.getUser(token);
      req.user = data?.user || null;
    }
    next();
  } catch (error) {
    next();
  }
};

module.exports = {
  verifyToken,
  optionalAuth
};
