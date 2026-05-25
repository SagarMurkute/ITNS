import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const SOCKET_SERVER_URL = 'http://localhost:5000';

export const useLiveMatch = (matchId) => {
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!matchId) return;

    const socket = io(SOCKET_SERVER_URL);

    socket.emit('joinMatch', matchId);

    socket.on('scoreUpdate', (data) => {
      setMatchData(data);
      setLoading(false);
      setError(null);
    });

    socket.on('connect_error', () => {
      setError('Live connection loss. Re-establishing link...');
      setLoading(false);
    });

    return () => {
      socket.disconnect();
    };
  }, [matchId]);

  return { matchData, loading, error };
};