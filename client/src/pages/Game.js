import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import ChessBoard from '../components/ChessBoard';

export default function Game() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [socket, setSocket] = useState(null);
  const [playerColor, setPlayerColor] = useState(null);
  const [gameStatus, setGameStatus] = useState('connecting');
  const [waitingMsg, setWaitingMsg] = useState('');
  const [opponents, setOpponents] = useState([]);

  useEffect(() => {
    const s = io('http://localhost:5000');
    setSocket(s);

    s.on('connect', () => {
      s.emit('joinRoom', { roomId, username: user?.username });
    });

    s.on('assignColor', ({ color }) => {
      setPlayerColor(color);
    });

    s.on('waiting', ({ message }) => {
      setGameStatus('waiting');
      setWaitingMsg(message);
    });

    s.on('gameStart', ({ players }) => {
      setGameStatus('playing');
      setOpponents(players);
    });

    s.on('roomFull', ({ message }) => {
      alert(message);
      navigate('/lobby');
    });

    return () => s.disconnect();
  }, [roomId, user, navigate]);

  if (gameStatus === 'connecting') {
    return <div style={styles.loading}>🔌 Connecting to server...</div>;
  }

  if (gameStatus === 'waiting') {
    return (
      <div style={styles.waiting}>
        <div style={styles.waitCard}>
          <h2 style={styles.waitTitle}>⏳ Waiting for Opponent</h2>
          <div style={styles.roomDisplay}>
            <p style={{ color: '#aaa', margin: '0 0 8px' }}>Room ID:</p>
            <div style={styles.roomId}>{roomId}</div>
          </div>
          <p style={{ color: '#aaa', fontSize: '14px' }}>Share this Room ID with your friend!</p>
          <p style={{ color: '#f0d060' }}>You are playing as: {playerColor === 'w' ? '⬜ White' : '⬛ Black'}</p>
          <button style={styles.backBtn} onClick={() => navigate('/lobby')}>← Back to Lobby</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>♟ ChessMate</h1>
        <div style={styles.players}>
          {opponents.map(p => (
            <span key={p.color} style={styles.player}>
              {p.color === 'w' ? '⬜' : '⬛'} {p.username}
            </span>
          ))}
        </div>
        <button style={styles.backBtn} onClick={() => navigate('/lobby')}>← Lobby</button>
      </div>

      <div style={styles.boardContainer}>
        {socket && playerColor && (
          <ChessBoard
            socket={socket}
            roomId={roomId}
            playerColor={playerColor}
            username={user?.username}
          />
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#1a1a2e', color: '#fff' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 32px', borderBottom: '1px solid #0f3460' },
  logo: { color: '#f0d060', margin: 0 },
  players: { display: 'flex', gap: '24px' },
  player: { color: '#ccc', fontSize: '14px' },
  boardContainer: { padding: '24px', display: 'flex', justifyContent: 'center' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a1a2e', color: '#f0d060', fontSize: '20px' },
  waiting: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a1a2e' },
  waitCard: { background: '#16213e', padding: '48px', borderRadius: '16px', textAlign: 'center', maxWidth: '400px' },
  waitTitle: { color: '#fff', marginBottom: '24px' },
  roomDisplay: { background: '#0f3460', padding: '20px', borderRadius: '8px', marginBottom: '16px' },
  roomId: { fontSize: '32px', fontWeight: 'bold', color: '#f0d060', letterSpacing: '8px' },
  backBtn: { background: 'transparent', border: '1px solid #555', color: '#aaa', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', marginTop: '16px' }
};
