const express = require('express');
const authMiddleware = require('../middleware/auth');
const Game = require('../models/Game');
const { v4: uuidv4 } = require('crypto');

const router = express.Router();

// POST /api/game/create  - create a new game room
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    res.json({ roomId, message: 'Room created! Share this ID with your friend.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/game/history  - get user's game history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const games = await Game.find({
      $or: [{ playerWhite: req.user.id }, { playerBlack: req.user.id }]
    }).sort({ createdAt: -1 }).limit(10);
    res.json(games);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
