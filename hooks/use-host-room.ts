'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { HEARTBEAT_INTERVAL_MS } from '@/lib/constants';
import { createMessage, isPeerMessage } from '@/lib/messages';
import {
  createRoomState,
  resetVotes,
  revealVotes,
  setVote,
  setVoterDisconnected,
  upsertVoter,
} from '@/lib/room-state';
import { PeerMessage, RoomState, VoteValue } from '@/lib/types';

export const useHostRoom = () => {
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [status, setStatus] = useState('Idle');
  const [error, setError] = useState<string | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const connectionsRef = useRef<Map<string, DataConnection>>(new Map());
  const roomStateRef = useRef<RoomState | null>(null);
  const heartbeatRef = useRef<number | null>(null);

  const broadcastSyncState = useCallback((nextState: RoomState) => {
    const sync = createMessage('SYNC_STATE', { roomState: nextState }, nextState.roomId);
    connectionsRef.current.forEach((conn) => {
      try {
        conn.send(sync);
      } catch {
        // Ignore transient connection-send failures; next sync or reconnect will recover.
      }
    });
  }, []);

  const updateRoomState = useCallback(
    (updater: (prev: RoomState) => RoomState) => {
      setRoomState((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        roomStateRef.current = next;
        broadcastSyncState(next);
        return next;
      });
    },
    [broadcastSyncState]
  );

  const handleMessage = useCallback(
    (conn: DataConnection, message: PeerMessage) => {
      if (message.type === 'JOIN') {
        updateRoomState((prev) => {
          const next = upsertVoter(prev, conn.peer, message.payload.name);
          if (conn.open) {
            conn.send(createMessage('SYNC_STATE', { roomState: next }, next.roomId));
          }
          return next;
        });
      }
      if (message.type === 'VOTE') {
        updateRoomState((prev) => setVote(prev, conn.peer, message.payload.vote as VoteValue));
      }
      if (message.type === 'HEARTBEAT') {
        const currentState = roomStateRef.current;
        if (!currentState) return;
        conn.send(createMessage('SYNC_STATE', { roomState: currentState }, currentState.roomId));
      }
    },
    [updateRoomState]
  );

  const bindConnection = useCallback(
    (conn: DataConnection) => {
      connectionsRef.current.set(conn.peer, conn);

      conn.on('open', () => {
        const currentState = roomStateRef.current;
        if (!currentState) return;
        conn.send(createMessage('SYNC_STATE', { roomState: currentState }, currentState.roomId));
      });

      conn.on('data', (raw) => {
        if (!isPeerMessage(raw)) return;
        handleMessage(conn, raw);
      });

      conn.on('close', () => {
        connectionsRef.current.delete(conn.peer);
        updateRoomState((prev) => setVoterDisconnected(prev, conn.peer));
      });

      conn.on('error', () => {
        connectionsRef.current.delete(conn.peer);
        updateRoomState((prev) => setVoterDisconnected(prev, conn.peer));
      });

      const current = roomStateRef.current;
      if (current) {
        const sync = createMessage('SYNC_STATE', { roomState: current }, current.roomId);
        conn.send(sync);
      }
    },
    [handleMessage, updateRoomState]
  );

  const startHosting = useCallback(
    (roomId: string) => {
      setError(null);
      setStatus('Creating room...');

      const peer = new Peer(roomId);
      peerRef.current = peer;

      const initial = createRoomState(roomId);
      roomStateRef.current = initial;
      setRoomState(initial);

      peer.on('open', () => {
        setStatus('Hosting');
      });

      peer.on('connection', (conn) => {
        bindConnection(conn);
      });

      peer.on('error', (peerError) => {
        setStatus('Error');
        setError(peerError.message);
      });

      peer.on('disconnected', () => {
        setStatus('Disconnected');
      });

      if (heartbeatRef.current) {
        window.clearInterval(heartbeatRef.current);
      }

      heartbeatRef.current = window.setInterval(() => {
        const activeRoom = roomStateRef.current;
        if (!activeRoom) return;
        const ping = createMessage('HEARTBEAT', {}, activeRoom.roomId);
        connectionsRef.current.forEach((conn) => {
          if (conn.open) conn.send(ping);
        });
      }, HEARTBEAT_INTERVAL_MS);
    },
    [bindConnection]
  );

  const reveal = useCallback(() => {
    updateRoomState((prev) => revealVotes(prev));
  }, [updateRoomState]);

  const reset = useCallback(() => {
    updateRoomState((prev) => resetVotes(prev));
  }, [updateRoomState]);

  useEffect(() => {
    const connections = connectionsRef.current;
    return () => {
      if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
      connections.forEach((conn) => conn.close());
      connections.clear();
      peerRef.current?.destroy();
    };
  }, []);

  return {
    roomState,
    status,
    error,
    startHosting,
    reveal,
    reset,
  };
};
