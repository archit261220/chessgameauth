import React, { useState, useEffect, useCallback } from 'react';
import { Chess } from 'chess.js';

const PIECE_UNICODE = {
  wK:'♔', wQ:'♕', wR:'♖', wB:'♗', wN:'♘', wP:'♙',
  bK:'♚', bQ:'♛', bR:'♜', bB:'♝', bN:'♞', bP:'♟'
};

const FILES = ['a','b','c','d','e','f','g','h'];
const RANKS = [8,7,6,5,4,3,2,1];

export default function ChessBoard({ socket, roomId, playerColor, username }) {
  const [chess] = useState(new Chess());
  const [board, setBoard] = useState(chess.board());
  const [selected, setSelected] = useState(null);
  const [validMoves, setValidMoves] = useState([]);
  const [turn, setTurn] = useState('w');
  const [status, setStatus] = useState('');
  const [lastMove, setLastMove] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [gameOver, setGameOver] = useState(false);

  const refreshBoard = useCallback(() => {
    setBoard(chess.board());
    setTurn(chess.turn());

    if (chess.isCheckmate()) {
      const winner = chess.turn() === 'w' ? 'Black' : 'White';
      setStatus(`♛ Checkmate! ${winner} wins!`);
      setGameOver(true);
      socket.emit('gameOver', { roomId, winner: winner.toLowerCase() });
    } else if (chess.isDraw()) {
      setStatus('½ Draw!');
      setGameOver(true);
    } else if (chess.isCheck()) {
      setStatus(`⚠️ ${chess.turn() === 'w' ? 'White' : 'Black'} is in Check!`);
    } else {
      setStatus(`${chess.turn() === 'w' ? 'White' : 'Black'}'s turn`);
    }
  }, [chess, socket, roomId]);

  useEffect(() => {
    if (!socket) return;

    // Receive move from opponent
    socket.on('boardUpdate', ({ fen, lastMove: lm }) => {
      chess.load(fen);
      setLastMove(lm);
      refreshBoard();
    });

    socket.on('gameEnded', ({ winner }) => {
      setStatus(`Game Over! ${winner} wins!`);
      setGameOver(true);
    });

    socket.on('opponentLeft', ({ message }) => {
      setStatus(message);
      setGameOver(true);
    });

    socket.on('receiveMessage', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    refreshBoard();

    return () => {
      socket.off('boardUpdate');
      socket.off('gameEnded');
      socket.off('opponentLeft');
      socket.off('receiveMessage');
    };
  }, [socket, chess, refreshBoard]);

  const handleSquareClick = (row, col) => {
    if (gameOver) return;
    if (chess.turn() !== playerColor) return; // not your turn

    const file = FILES[col];
    const rank = RANKS[row];
    const square = `${file}${rank}`;

    if (selected) {
      // Try to make a move
      const move = chess.move({ from: selected, to: square, promotion: 'q' });
      if (move) {
        const fen = chess.fen();
        setLastMove({ from: selected, to: square });
        setSelected(null);
        setValidMoves([]);
        refreshBoard();
        // Send to opponent
        socket.emit('makeMove', { roomId, from: selected, to: square, fen });
      } else {
        // Select new piece
        selectSquare(square);
      }
    } else {
      selectSquare(square);
    }
  };

  const selectSquare = (square) => {
    const piece = chess.get(square);
    if (piece && piece.color === playerColor) {
      setSelected(square);
      const moves = chess.moves({ square, verbose: true });
      setValidMoves(moves.map(m => m.to));
    } else {
      setSelected(null);
      setValidMoves([]);
    }
  };

  const getSquareName = (row, col) => `${FILES[col]}${RANKS[row]}`;

  const sendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    socket.emit('sendMessage', { roomId, message: chatInput });
    setChatInput('');
  };

  const isLight = (row, col) => (row + col) % 2 === 0;

  return (
    <div style={styles.wrapper}>
      {/* Status bar */}
      <div style={styles.statusBar}>
        <span style={styles.statusText}>{status}</span>
        <span style={styles.colorBadge}>
          You are: {playerColor === 'w' ? '⬜ White' : '⬛ Black'}
        </span>
      </div>

      <div style={styles.gameArea}>
        {/* Chess Board */}
        <div style={styles.boardWrapper}>
          {/* Rank labels */}
          <div style={styles.rankLabels}>
            {RANKS.map(r => <div key={r} style={styles.rankLabel}>{r}</div>)}
          </div>
          <div>
            <div style={styles.board}>
              {board.map((row, rowIdx) =>
                row.map((piece, colIdx) => {
                  const sq = getSquareName(rowIdx, colIdx);
                  const isSelected = selected === sq;
                  const isValid = validMoves.includes(sq);
                  const isLastMove = lastMove && (lastMove.from === sq || lastMove.to === sq);
                  const light = isLight(rowIdx, colIdx);

                  let bg = light ? '#f0d9b5' : '#b58863';
                  if (isSelected) bg = '#f6f669';
                  else if (isLastMove) bg = light ? '#cdd26a' : '#aaa23a';

                  return (
                    <div key={sq} style={{ ...styles.square, background: bg }}
                      onClick={() => handleSquareClick(rowIdx, colIdx)}>
                      {isValid && (
                        <div style={piece ? styles.captureHint : styles.moveHint} />
                      )}
                      {piece && (
                        <span style={{
                          ...styles.piece,
                          color: piece.color === 'w' ? '#fff' : '#1a1a2e',
                          textShadow: piece.color === 'w' ? '0 1px 3px #333' : '0 1px 3px #999'
                        }}>
                          {PIECE_UNICODE[`${piece.color}${piece.type.toUpperCase()}`]}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            {/* File labels */}
            <div style={styles.fileLabels}>
              {FILES.map(f => <div key={f} style={styles.fileLabel}>{f}</div>)}
            </div>
          </div>
        </div>

        {/* Chat */}
        <div style={styles.chat}>
          <h3 style={styles.chatTitle}>💬 Chat</h3>
          <div style={styles.messages}>
            {messages.length === 0 && <p style={styles.noMsg}>No messages yet...</p>}
            {messages.map((m, i) => (
              <div key={i} style={styles.message}>
                <span style={styles.msgUser}>{m.username}: </span>
                <span style={styles.msgText}>{m.message}</span>
                <span style={styles.msgTime}>{m.time}</span>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} style={styles.chatForm}>
            <input style={styles.chatInput} placeholder="Type a message..."
              value={chatInput} onChange={e => setChatInput(e.target.value)} />
            <button type="submit" style={styles.sendBtn}>Send</button>
          </form>
        </div>
      </div>
    </div>
  );
}

const SQ = 70;
const styles = {
  wrapper: { width: '100%' },
  statusBar: { background: '#0f3460', padding: '12px 20px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  statusText: { color: '#f0d060', fontWeight: 'bold', fontSize: '16px' },
  colorBadge: { color: '#aaa', fontSize: '14px' },
  gameArea: { display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' },
  boardWrapper: { display: 'flex' },
  rankLabels: { display: 'flex', flexDirection: 'column' },
  rankLabel: { width: '20px', height: `${SQ}px`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '12px' },
  board: { display: 'grid', gridTemplateColumns: `repeat(8, ${SQ}px)`, gridTemplateRows: `repeat(8, ${SQ}px)`, border: '2px solid #0f3460', borderRadius: '4px', overflow: 'hidden' },
  square: { width: `${SQ}px`, height: `${SQ}px`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' },
  piece: { fontSize: '42px', lineHeight: 1, userSelect: 'none', zIndex: 2 },
  moveHint: { position: 'absolute', width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(0,0,0,0.2)', zIndex: 1 },
  captureHint: { position: 'absolute', width: '100%', height: '100%', border: '4px solid rgba(0,0,0,0.3)', borderRadius: '4px', boxSizing: 'border-box', zIndex: 1 },
  fileLabels: { display: 'flex', marginLeft: 0 },
  fileLabel: { width: `${SQ}px`, textAlign: 'center', color: '#aaa', fontSize: '12px', paddingTop: '4px' },
  chat: { background: '#16213e', borderRadius: '12px', width: '260px', display: 'flex', flexDirection: 'column', padding: '16px', maxHeight: `${SQ * 8 + 60}px` },
  chatTitle: { color: '#f0d060', margin: '0 0 12px' },
  messages: { flex: 1, overflowY: 'auto', marginBottom: '12px' },
  noMsg: { color: '#555', fontSize: '13px', textAlign: 'center' },
  message: { padding: '6px 0', borderBottom: '1px solid #0f3460' },
  msgUser: { color: '#f0d060', fontWeight: 'bold', fontSize: '12px' },
  msgText: { color: '#ccc', fontSize: '12px' },
  msgTime: { color: '#555', fontSize: '10px', marginLeft: '6px' },
  chatForm: { display: 'flex', gap: '8px' },
  chatInput: { flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #0f3460', background: '#0f3460', color: '#fff', fontSize: '13px' },
  sendBtn: { background: '#f0d060', color: '#1a1a2e', border: 'none', borderRadius: '6px', padding: '8px 12px', fontWeight: 'bold', cursor: 'pointer' }
};
