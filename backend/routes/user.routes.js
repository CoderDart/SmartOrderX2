const express = require('express');
const supabase = require('../config/supabase');
const { verifyToken } = require('../middleware/auth.middleware');

const router = express.Router();

// Get user profile
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch user metadata
    const { data: userData } = await supabase.auth.admin.getUserById(userId);

    res.status(200).json({
      id: userData.user.id,
      email: userData.user.email,
      name: userData.user.user_metadata?.name || userData.user.email.split('@')[0],
      createdAt: userData.user.created_at,
      lastSignIn: userData.user.last_sign_in_at
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, metadata } = req.body;

    const updates = {};
    if (name) {
      updates.data = { name };
    }
    if (metadata) {
      updates.data = { ...updates.data, ...metadata };
    }

    const { data, error } = await supabase.auth.admin.updateUserById(userId, updates);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      user: data.user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user preferences
router.get('/preferences', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;

    // Placeholder for user preferences (replace with database query)
    const preferences = {
      userId,
      emailNotifications: true,
      smsNotifications: false,
      currency: 'USD',
      theme: 'light'
    };

    res.status(200).json(preferences);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user preferences
router.put('/preferences', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { emailNotifications, smsNotifications, currency, theme } = req.body;

    // Placeholder for updating preferences (replace with database update)
    const updatedPreferences = {
      userId,
      emailNotifications: emailNotifications !== undefined ? emailNotifications : true,
      smsNotifications: smsNotifications !== undefined ? smsNotifications : false,
      currency: currency || 'USD',
      theme: theme || 'light'
    };

    res.status(200).json({
      message: 'Preferences updated',
      preferences: updatedPreferences
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
