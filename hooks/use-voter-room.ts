'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { HEARTBEAT_INTERVAL_MS } from '@/lib/constants';
import { createMessage } from '@/lib/messages';
import { PeerMessage, RoomState, VoteValue } from '@/lib/types';
import { generateVoterId } from '@/lib/id-helpers';

export const useVoterRoom = () => {
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [status, setStatus] = useState('Idle');
  const [error, setError] = useState<string | null>(null);
  const [hostClockOffsetMs, setHostClockOffsetMs] = useState(0);
  const [voterId, setVoterId] = useState<string>('');
  const [pendingVote, setPendingVote] = useState<VoteValue | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const heartbeatRef = useRef<number | null>(null);
  const roomIdRef = useRef<string>('');
  const nameRef = useRef<string>('');
  const lastHeartbeatSentAtRef = useRef<number | null>(null);

  const connectToRoom = useCallback((roomId: string, name: string) => {
    setError(null);
    setStatus('Connecting...');

    roomIdRef.current = roomId;
    nameRef.current = name;
    setPendingVote(null);

    // Tear down any existing connection before creating a new one.
    if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
    connRef.current?.close();
    peerRef.current?.destroy();

    const storageKey = `voter-id:${roomId}`;
    let voterId = sessionStorage.getItem(storageKey);
    if (!voterId) {
      voterId = generateVoterId();
      sessionStorage.setItem(storageKey, voterId);
    }
    setVoterId(voterId);

    const peer = new Peer();
    peerRef.current = peer;

    peer.on('open', (peerId) => {
      const conn = peer.connect(roomId, { reliable: true });
      connRef.current = conn;

      conn.on('open', () => {
        setStatus('Connected');
        conn.send(createMessage('JOIN', { name, voterId: voterId! }, peerId));

        const syncHeartbeat = () => {
          lastHeartbeatSentAtRef.current = Date.now();
          conn.send(createMessage('HEARTBEAT', {}, peerId));
        };

        syncHeartbeat();
        if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
        heartbeatRef.current = window.setInterval(() => {
          syncHeartbeat();
        }, HEARTBEAT_INTERVAL_MS);
      });

      conn.on('data', (raw) => {
        const message = raw as Partial<PeerMessage> & {
          payload?: { roomState?: RoomState };
        };
        if (!message || typeof message !== 'object') return;
        if (message.type !== 'SYNC_STATE') return;
        if (!message.payload?.roomState) return;

        if (typeof message.timestamp === 'number') {
          const receivedAt = Date.now();
          const sentAt = lastHeartbeatSentAtRef.current;

          let nextOffset = message.timestamp - receivedAt;
          if (sentAt !== null) {
            const roundTripMs = receivedAt - sentAt;
            if (roundTripMs >= 0 && roundTripMs <= HEARTBEAT_INTERVAL_MS * 2) {
              const estimatedClientAtHostTimestamp = sentAt + roundTripMs / 2;
              nextOffset = message.timestamp - estimatedClientAtHostTimestamp;
            }
          }

          // Weighted smoothing keeps clock stable while still reacting quickly.
          setHostClockOffsetMs((prev) => Math.round(prev * 0.6 + nextOffset * 0.4));
        }

        setRoomState(message.payload.roomState);

        const currentVoter = message.payload.roomState.voters[voterId!];
        setPendingVote((previousPendingVote) => {
          if (previousPendingVote === null) return previousPendingVote;
          if (!currentVoter || !currentVoter.hasVoted || currentVoter.vote === null) return null;
          if (currentVoter.vote === previousPendingVote) return null;
          return previousPendingVote;
        });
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

  const reconnect = useCallback(() => {
    const roomId = roomIdRef.current;
    const name = nameRef.current;
    if (!roomId || !name) return;
    connectToRoom(roomId, name);
  }, [connectToRoom]);

  const castVote = useCallback((vote: VoteValue) => {
    const peerId = peerRef.current?.id;
    const conn = connRef.current;
    if (!peerId || !conn?.open) {
      setError('Connection is not ready. Please reconnect and try again.');
      return;
    }
    setPendingVote(vote);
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
    voterId,
    pendingVote,
    hostClockOffsetMs,
    status,
    error,
    connectToRoom,
    reconnect,
    castVote,
  };
};
