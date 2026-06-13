const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  roomId: { type: String, required: true },
  playerWhite: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  playerBlack: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  winner: { type: String, enum: ['white', 'black', 'draw', null], default: null },
  moveHistory: [{ from: String, to: String, color: String }],
  status: { type: String, enum: ['playing', 'finished'], default: 'playing' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Game', gameSchema);
