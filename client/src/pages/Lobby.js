import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Lobby() {
  const [roomInput, setRoomInput] = useState('');
  const [createdRoom, setCreatedRoom] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const createRoom = async () => {
    try {
      const res = await axios.post('/api/game/create');
      setCreatedRoom(res.data.roomId);
    } catch (err) {
      alert('Error creating room');
    }
  };

  const joinRoom = () => {
    const rid = roomInput.trim().toUpperCase();
    if (!rid) return alert('Enter a room ID!');
    navigate(`/game/${rid}`);
  };

  const goToCreatedRoom = () => {
    if (createdRoom) navigate(`/game/${createdRoom}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>♟ ChessMate</h1>
        <div style={styles.userInfo}>
          <span style={styles.username}>👤 {user?.username}</span>
          <button style={styles.logoutBtn} onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>🎮 Create a New Game</h2>
          <p style={styles.cardDesc}>Create a room and share the ID with your friend</p>
          <button style={styles.primaryBtn} onClick={createRoom}>Create Room</button>
          {createdRoom && (
            <div style={styles.roomCreated}>
              <p style={styles.roomLabel}>Your Room ID:</p>
              <div style={styles.roomId}>{createdRoom}</div>
              <p style={styles.shareText}>Share this with your friend!</p>
              <button style={styles.primaryBtn} onClick={goToCreatedRoom}>Enter Room</button>
            </div>
          )}
        </div>

        <div style={styles.divider}>OR</div>

        <div style={styles.card}>
          <h2 style={styles.cardTitle}>🚪 Join Existing Game</h2>
          <p style={styles.cardDesc}>Enter the room ID shared by your friend</p>
          <input style={styles.input} placeholder="Enter Room ID (e.g. AB12CD)"
            value={roomInput} onChange={e => setRoomInput(e.target.value.toUpperCase())}
            maxLength={6} />
          <button style={styles.primaryBtn} onClick={joinRoom}>Join Room</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#1a1a2e', color: '#fff' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', borderBottom: '1px solid #0f3460' },
  logo: { color: '#f0d060', margin: 0, fontSize: '1.8rem' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '16px' },
  username: { color: '#aaa', fontSize: '14px' },
  logoutBtn: { background: 'transparent', border: '1px solid #555', color: '#aaa', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer' },
  content: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '40px', padding: '60px 20px', flexWrap: 'wrap' },
  card: { background: '#16213e', padding: '40px', borderRadius: '12px', width: '300px', textAlign: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' },
  cardTitle: { color: '#f0d060', margin: '0 0 10px' },
  cardDesc: { color: '#aaa', fontSize: '13px', margin: '0 0 24px' },
  primaryBtn: { background: '#f0d060', color: '#1a1a2e', border: 'none', padding: '12px 28px', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', width: '100%', marginTop: '8px' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #0f3460', background: '#0f3460', color: '#fff', fontSize: '16px', textAlign: 'center', letterSpacing: '4px', fontWeight: 'bold', boxSizing: 'border-box', marginBottom: '8px' },
  divider: { color: '#555', fontSize: '18px', fontWeight: 'bold' },
  roomCreated: { marginTop: '20px', padding: '16px', background: '#0f3460', borderRadius: '8px' },
  roomLabel: { color: '#aaa', fontSize: '12px', margin: '0 0 8px' },
  roomId: { fontSize: '28px', fontWeight: 'bold', color: '#f0d060', letterSpacing: '6px', margin: '0 0 8px' },
  shareText: { color: '#aaa', fontSize: '12px', margin: '0 0 12px' }
};
