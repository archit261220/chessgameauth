const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const gameRoutes = require('./routes/game');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:3000', methods: ['GET', 'POST'] }
});

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);

// MongoDB connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// ── SOCKET.IO CHESS LOGIC ──
// rooms: { roomId: { players: [socketId1, socketId2], board, turn, status } }
const rooms = {};

// Simple initial board state (FEN-style pieces)
function initialBoard() {
  return [
    ['bR','bN','bB','bQ','bK','bB','bN','bR'],
    ['bP','bP','bP','bP','bP','bP','bP','bP'],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    ['wP','wP','wP','wP','wP','wP','wP','wP'],
    ['wR','wN','wB','wQ','wK','wB','wN','wR'],
  ];
}

io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  // Join or create a room
  socket.on('joinRoom', ({ roomId, username }) => {
    socket.join(roomId);
    socket.data.username = username;
    socket.data.roomId = roomId;

    if (!rooms[roomId]) {
      rooms[roomId] = {
        players: [],
        board: initialBoard(),
        turn: 'w',
        status: 'waiting',
        moveHistory: []
      };
    }

    const room = rooms[roomId];

    if (room.players.length < 2) {
      const color = room.players.length === 0 ? 'w' : 'b';
      room.players.push({ id: socket.id, username, color });

      socket.emit('assignColor', { color, roomId });

      if (room.players.length === 2) {
        room.status = 'playing';
        io.to(roomId).emit('gameStart', {
          board: room.board,
          turn: room.turn,
          players: room.players.map(p => ({ username: p.username, color: p.color }))
        });
      } else {
        socket.emit('waiting', { message: 'Waiting for opponent to join...' });
      }
    } else {
      socket.emit('roomFull', { message: 'Room is full!' });
    }
  });

  // Handle a move
  socket.on('makeMove', ({ roomId, from, to, newBoard }) => {
    const room = rooms[roomId];
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (!player || player.color !== room.turn) return;

    // Update board state
    room.board = newBoard;
    room.turn = room.turn === 'w' ? 'b' : 'w';
    room.moveHistory.push({ from, to, color: player.color });

    // Broadcast updated board to both players
    io.to(roomId).emit('boardUpdate', {
      board: room.board,
      turn: room.turn,
      lastMove: { from, to }
    });
  });

  // Handle game over
  socket.on('gameOver', ({ roomId, winner }) => {
    io.to(roomId).emit('gameEnded', { winner });
    if (rooms[roomId]) rooms[roomId].status = 'finished';
  });

  // Chat message
  socket.on('sendMessage', ({ roomId, message }) => {
    io.to(roomId).emit('receiveMessage', {
      username: socket.data.username,
      message,
      time: new Date().toLocaleTimeString()
    });
  });

  socket.on('disconnect', () => {
    const { roomId } = socket.data;
    if (roomId && rooms[roomId]) {
      io.to(roomId).emit('opponentLeft', { message: 'Opponent disconnected!' });
      delete rooms[roomId];
    }
    console.log('🔌 User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
