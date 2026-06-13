# ♟ ChessMate - MERN Stack Chess Game

A full-stack multiplayer Chess game built with the MERN stack featuring real-time gameplay and JWT authentication.

## Tech Stack
- **Frontend:** React.js, React Router, Socket.io-client, Chess.js
- **Backend:** Node.js, Express.js, Socket.io
- **Database:** MongoDB, Mongoose
- **Auth:** JWT (JSON Web Tokens), bcryptjs

## Features
- ✅ User Registration & Login (JWT Authentication)
- ✅ Create or Join game rooms with a 6-digit Room ID
- ✅ Real-time multiplayer chess with Socket.io
- ✅ Full chess move validation using Chess.js
- ✅ Check, Checkmate & Draw detection
- ✅ In-game chat between players
- ✅ Protected routes (only logged-in users can play)

## Folder Structure
```
chess-game/
├── server/          # Node.js + Express backend
│   ├── models/      # MongoDB models (User, Game)
│   ├── routes/      # API routes (auth, game)
│   ├── middleware/  # JWT auth middleware
│   ├── index.js     # Main server + Socket.io
│   └── .env         # Environment variables
└── client/          # React frontend
    └── src/
        ├── pages/       # Login, Register, Lobby, Game
        ├── components/  # ChessBoard component
        └── context/     # AuthContext (global user state)
```

## Setup & Run

### Step 1 — Install backend dependencies
```bash
cd server
npm install
```

### Step 2 — Install frontend dependencies
```bash
cd ../client
npm install
```

### Step 3 — Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On Windows: Start MongoDB from Services or run:
mongod

# On Mac/Linux:
sudo systemctl start mongod
```

### Step 4 — Start the backend server
```bash
cd server
npm run dev
# Server runs on http://localhost:5000
```

### Step 5 — Start the React frontend (new terminal)
```bash
cd client
npm start
# App opens on http://localhost:3000
```

## How to Play
1. Open `http://localhost:3000` in two browser tabs (or two devices on same network)
2. Register two different accounts
3. In Tab 1: Click **Create Room** → copy the Room ID
4. In Tab 2: Paste the Room ID → click **Join Room**
5. Game starts automatically — play chess!

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user (protected) |
| POST | /api/game/create | Create new game room (protected) |
| GET | /api/game/history | Get game history (protected) |
