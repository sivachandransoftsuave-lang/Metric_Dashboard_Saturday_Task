import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type { MetricsPayload } from './types';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
const MAX_HISTORY = 30;

export function useMetrics() {
  const [latest, setLatest] = useState<MetricsPayload | null>(null);
  const [history, setHistory] = useState<MetricsPayload[]>([]);
  const [connected, setConnected] = useState(false);
  const [updateCount, setUpdateCount] = useState(0);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(`${BACKEND_URL}/metrics`, {
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('metrics', (payload: MetricsPayload) => {
      setLatest(payload);
      setUpdateCount((n) => n + 1);
      setHistory((prev) => [...prev.slice(-MAX_HISTORY + 1), payload]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { latest, history, connected, updateCount };
}
