'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { HEARTBEAT_INTERVAL_MS } from '@/lib/constants';
import { createMessage } from '@/lib/messages';
import { PeerMessage, RoomState, VoteValue } from '@/lib/types';

export const useVoterRoom = () => {
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [status, setStatus] = useState('Idle');
  const [error, setError] = useState<string | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const heartbeatRef = useRef<number | null>(null);

  const connectToRoom = useCallback((roomId: string, name: string) => {
    setError(null);
    setStatus('Connecting...');

    const peer = new Peer();
    peerRef.current = peer;

    peer.on('open', (peerId) => {
      const conn = peer.connect(roomId, { reliable: true });
      connRef.current = conn;

      conn.on('open', () => {
        setStatus('Connected');
        conn.send(createMessage('JOIN', { name }, peerId));

        if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
        heartbeatRef.current = window.setInterval(() => {
          conn.send(createMessage('HEARTBEAT', {}, peerId));
        }, HEARTBEAT_INTERVAL_MS);
      });

      conn.on('data', (raw) => {
        const message = raw as Partial<PeerMessage> & {
          payload?: { roomState?: RoomState };
        };
        if (!message || typeof message !== 'object') return;
        if (message.type !== 'SYNC_STATE') return;
        if (!message.payload?.roomState) return;
        setRoomState(message.payload.roomState);
      });

      conn.on('close', () => {
        setStatus('Disconnected');
      });

      conn.on('error', () => {
        setStatus('Error');
        setError('Unable to connect to host room.');
      });
    });

    peer.on('error', (peerError) => {
      setStatus('Error');
      setError(peerError.message);
    });
  }, []);

  const castVote = useCallback((vote: VoteValue) => {
    const peerId = peerRef.current?.id;
    const conn = connRef.current;
    if (!peerId || !conn?.open) return;
    conn.send(createMessage('VOTE', { vote }, peerId));
  }, []);

  useEffect(() => {
    return () => {
      if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
      connRef.current?.close();
      peerRef.current?.destroy();
    };
  }, []);

  return {
    roomState,
    status,
    error,
    connectToRoom,
    castVote,
  };
};
