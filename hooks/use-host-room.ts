'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { HEARTBEAT_INTERVAL_MS } from '@/lib/constants';
import { createMessage, isPeerMessage } from '@/lib/messages';
import {
  createRoomState,
  endTimerAndClearVotes,
  getRemainingTimerMs,
  isVoterKicked,
  isTimerExpired,
  isTimerRunning,
  kickVoter,
  markAllVotersDisconnected,
  resetTimer,
  resetVotes,
  revealVotes,
  setVote,
  startTimer,
  stopTimer,
  setVoterDisconnected,
  upsertVoter,
} from '@/lib/room-state';
import { PeerMessage, RoomState, VoteValue } from '@/lib/types';

const STORAGE_KEY_ROOM_ID = 'host-room-id';
const STORAGE_KEY_ROOM_STATE = 'host-room-state';

const readSavedRoomId = (): string | null => {
  try {
    return sessionStorage.getItem(STORAGE_KEY_ROOM_ID);
  } catch {
    return null;
  }
};

const readSavedRoomState = (): RoomState | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY_ROOM_STATE);
    return raw ? (JSON.parse(raw) as RoomState) : null;
  } catch {
    return null;
  }
};

const normalizeSavedRoomState = (saved: RoomState): RoomState => ({
  ...saved,
  kickedVoterIds: saved.kickedVoterIds ?? [],
  timerDurationMs: saved.timerDurationMs ?? null,
  timerEndsAt: saved.timerEndsAt ?? null,
  timerRemainingMs:
    saved.timerRemainingMs ??
    (saved.timerEndsAt
      ? Math.max(0, saved.timerEndsAt - Date.now())
      : (saved.timerDurationMs ?? null)),
});

export const useHostRoom = () => {
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [savedRoomId, setSavedRoomId] = useState<string | null>(null);
  const [status, setStatus] = useState('Idle');
  const [error, setError] = useState<string | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const connectionsRef = useRef<Map<string, DataConnection>>(new Map());
  const connToVoterIdRef = useRef<Map<string, string>>(new Map());
  const roomStateRef = useRef<RoomState | null>(null);
  const heartbeatRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const broadcastSyncState = useCallback((nextState: RoomState) => {
    const sync = createMessage('SYNC_STATE', { roomState: nextState }, nextState.roomId);
    connectionsRef.current.forEach((conn) => {
      try {
        conn.send(sync);
      } catch {
        // Ignore transient connection-send failures; next sync or reconnect will recover.
      }
    });
    try {
      sessionStorage.setItem(STORAGE_KEY_ROOM_STATE, JSON.stringify(nextState));
    } catch {}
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
      switch (message.type) {
        case 'JOIN': {
          const voterId = message.payload.voterId;
          const currentState = roomStateRef.current;
          if (currentState && isVoterKicked(currentState, voterId)) {
            conn.close();
            return;
          }

          connToVoterIdRef.current.set(conn.peer, voterId);
          updateRoomState((prev) => {
            const next = upsertVoter(prev, voterId, message.payload.name);
            if (conn.open) {
              conn.send(createMessage('SYNC_STATE', { roomState: next }, next.roomId));
            }
            return next;
          });
          break;
        }

        case 'VOTE': {
          const voterId = connToVoterIdRef.current.get(conn.peer) ?? conn.peer;
          updateRoomState((prev) => setVote(prev, voterId, message.payload.vote as VoteValue));
          break;
        }

        case 'HEARTBEAT': {
          const currentState = roomStateRef.current;
          if (!currentState) return;
          conn.send(createMessage('SYNC_STATE', { roomState: currentState }, currentState.roomId));
          break;
        }
        default:
          break;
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
        const voterId = connToVoterIdRef.current.get(conn.peer) ?? conn.peer;
        connToVoterIdRef.current.delete(conn.peer);
        connectionsRef.current.delete(conn.peer);
        updateRoomState((prev) => setVoterDisconnected(prev, voterId));
      });

      conn.on('error', () => {
        const voterId = connToVoterIdRef.current.get(conn.peer) ?? conn.peer;
        connToVoterIdRef.current.delete(conn.peer);
        connectionsRef.current.delete(conn.peer);
        updateRoomState((prev) => setVoterDisconnected(prev, voterId));
      });

      const current = roomStateRef.current;
      if (current) {
        const sync = createMessage('SYNC_STATE', { roomState: current }, current.roomId);
        conn.send(sync);
      }
    },
    [handleMessage, updateRoomState]
  );

  const clearSavedRoom = useCallback(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEY_ROOM_ID);
      sessionStorage.removeItem(STORAGE_KEY_ROOM_STATE);
    } catch {}
    setSavedRoomId(null);
  }, []);

  const startHosting = useCallback(
    (roomId: string, timerDurationMs?: number) => {
      setError(null);
      setStatus('Creating room...');

      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
      if (heartbeatRef.current) {
        window.clearInterval(heartbeatRef.current);
      }
      connectionsRef.current.forEach((conn) => conn.close());
      connectionsRef.current.clear();
      connToVoterIdRef.current.clear();
      peerRef.current?.destroy();

      const peer = new Peer(roomId);
      peerRef.current = peer;

      const saved = readSavedRoomState();
      const initial =
        saved && saved.roomId === roomId
          ? markAllVotersDisconnected(normalizeSavedRoomState(saved))
          : createRoomState(roomId, timerDurationMs ?? null);
      roomStateRef.current = initial;
      setRoomState(initial);
      setSavedRoomId(null);
      try {
        sessionStorage.setItem(STORAGE_KEY_ROOM_ID, roomId);
        sessionStorage.setItem(STORAGE_KEY_ROOM_STATE, JSON.stringify(initial));
      } catch {}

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

      heartbeatRef.current = window.setInterval(() => {
        const activeRoom = roomStateRef.current;
        if (!activeRoom) return;
        const ping = createMessage('HEARTBEAT', {}, activeRoom.roomId);
        connectionsRef.current.forEach((conn) => {
          if (conn.open) conn.send(ping);
        });
      }, HEARTBEAT_INTERVAL_MS);

      timerRef.current = window.setInterval(() => {
        const activeRoom = roomStateRef.current;
        if (!activeRoom) return;
        if (!isTimerExpired(activeRoom)) return;

        updateRoomState((prev) => {
          if (!isTimerExpired(prev)) return prev;
          return stopTimer(prev);
        });
      }, 200);
    },
    [bindConnection, updateRoomState]
  );

  const startRoundTimer = useCallback(() => {
    updateRoomState((prev) => startTimer(prev));
  }, [updateRoomState]);

  const stopRoundTimer = useCallback(() => {
    updateRoomState((prev) => stopTimer(prev));
  }, [updateRoomState]);

  const resetRoundTimer = useCallback(() => {
    updateRoomState((prev) => resetTimer(prev));
  }, [updateRoomState]);

  const endRoundTimer = useCallback(() => {
    updateRoomState((prev) => endTimerAndClearVotes(prev));
  }, [updateRoomState]);

  const reveal = useCallback(() => {
    updateRoomState((prev) => revealVotes(prev));
  }, [updateRoomState]);

  const reset = useCallback(() => {
    updateRoomState((prev) => resetVotes(prev));
  }, [updateRoomState]);

  const kickParticipant = useCallback(
    (voterId: string) => {
      for (const [peerId, mappedVoterId] of connToVoterIdRef.current.entries()) {
        if (mappedVoterId !== voterId) continue;
        const conn = connectionsRef.current.get(peerId);
        conn?.close();
        connectionsRef.current.delete(peerId);
        connToVoterIdRef.current.delete(peerId);
      }

      updateRoomState((prev) => kickVoter(prev, voterId));
    },
    [updateRoomState]
  );

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setSavedRoomId(readSavedRoomId());
  }, []);

  useEffect(() => {
    const connections = connectionsRef.current;
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
      connections.forEach((conn) => conn.close());
      connections.clear();
      peerRef.current?.destroy();
    };
  }, []);

  return {
    roomState,
    savedRoomId,
    isTimerRunning: roomState ? isTimerRunning(roomState) : false,
    remainingTimerMs: roomState ? getRemainingTimerMs(roomState) : 0,
    status,
    error,
    startHosting,
    clearSavedRoom,
    startRoundTimer,
    stopRoundTimer,
    resetRoundTimer,
    endRoundTimer,
    kickParticipant,
    reveal,
    reset,
  };
};
