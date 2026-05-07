const express = require('express');
const { verifyToken, optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// In-memory chat sessions (replace with database in production)
const chatSessions = new Map();
let sessionIdCounter = 1;

// Start new chat session
router.post('/chat/sessions', optionalAuth, (req, res) => {
  try {
    const userId = req.user?.id || `guest-${Date.now()}`;
    const sessionId = `SESSION-${sessionIdCounter++}-${Date.now()}`;

    const session = {
      sessionId,
      userId,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    chatSessions.set(sessionId, session);

    res.status(201).json({
      message: 'Chat session created',
      session
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send message to AI
router.post('/chat/sessions/:sessionId/messages', optionalAuth, (req, res) => {
  try {
    const { sessionId } = req.params;
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message required' });
    }

    const session = chatSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    // Add user message
    session.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Generate AI response (placeholder)
    const aiResponse = generateAIResponse(message);
    session.messages.push({
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date()
    });

    session.updatedAt = new Date();

    res.status(200).json({
      message: 'Message processed',
      session
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get chat history
router.get('/chat/sessions/:sessionId', optionalAuth, (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = chatSessions.get(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    res.status(200).json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// List user's chat sessions
router.get('/chat/sessions', verifyToken, (req, res) => {
  try {
    const userId = req.user.id;
    const userSessions = Array.from(chatSessions.values())
      .filter(session => session.userId === userId);

    res.status(200).json({
      total: userSessions.length,
      sessions: userSessions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Process purchase order document (AI-powered)
router.post('/process-po', verifyToken, (req, res) => {
  try {
    const { documentContent } = req.body;

    if (!documentContent) {
      return res.status(400).json({ error: 'Document content required' });
    }

    // Placeholder for PO processing
    const extractedItems = {
      items: [
        { productId: 1, quantity: 10, notes: 'Extracted from PO' }
      ],
      totalAmount: 150.00,
      extractionConfidence: 0.92
    };

    res.status(200).json({
      message: 'PO processed successfully',
      extractedItems
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to generate AI responses
function generateAIResponse(userMessage) {
  const responses = [
    'I can help you find precision components. What are you looking for?',
    'Let me search our catalog for the best options.',
    'I found several products matching your requirements. Would you like to see them?',
    'What specifications are important for your project?',
    'I can add items to your cart or help you place an order.'
  ];

  return responses[Math.floor(Math.random() * responses.length)];
}

module.exports = router;
