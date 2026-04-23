import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const SOCKET_URL = `${API_URL}/market`;
const IS_VERCEL = import.meta.env.VITE_VERCEL === 'true' || window.location.hostname.includes('vercel.app');

export const useMarketSocket = (symbols: string[]) => {
  const socketRef = useRef<Socket | null>(null);
  const [prices, setPrices] = useState<Record<string, any>>({});
  const pollingRef = useRef<any>(null);

  const fetchLatestPrices = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/analytics/filter?limit=100`);
      const data = await response.json();
      if (data.data) {
        const newPrices: Record<string, any> = {};
        data.data.forEach((s: any) => {
          newPrices[s.symbol] = {
            price: s.latestPrice,
            change: s.priceChangeValue,
            changePercent: s.priceChangePercent,
            timestamp: new Date()
          };
        });
        setPrices(prev => ({ ...prev, ...newPrices }));
      }
    } catch (err) {
      console.error('Polling error:', err);
    }
  }, []);

  const subscribe = useCallback((newSymbols: string[]) => {
    if (socketRef.current && !IS_VERCEL) {
      socketRef.current.emit('subscribeSymbols', newSymbols);
    } else if (IS_VERCEL) {
      fetchLatestPrices();
    }
  }, [fetchLatestPrices]);

  const unsubscribe = useCallback((oldSymbols: string[]) => {
    if (socketRef.current && !IS_VERCEL) {
      socketRef.current.emit('unsubscribeSymbols', oldSymbols);
    }
  }, []);

  useEffect(() => {
    // On Vercel, we skip Socket.io and use Polling
    if (IS_VERCEL) {
      console.log('[Market] Serverless environment detected. Using Polling.');
      fetchLatestPrices();
      pollingRef.current = setInterval(fetchLatestPrices, 8000); // 8 second polling
      return () => {
        if (pollingRef.current) clearInterval(pollingRef.current);
      };
    }

    // Local/Persistent environment: Use WebSockets
    if (!socketRef.current) {
      const s = io(SOCKET_URL, {
        transports: ['websocket', 'polling']
      });
      socketRef.current = s;

      s.on('connect', () => {
        console.log('Connected to market socket');
        // Use a ref current check to emit initial symbols
        if (symbols.length > 0) {
          s.emit('subscribeSymbols', symbols);
        }
      });

      s.on('priceUpdate', (data) => {
        setPrices((prev) => ({
          ...prev,
          [data.symbol]: data,
        }));
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [symbols, fetchLatestPrices]);

  return { prices, subscribe, unsubscribe };
};
