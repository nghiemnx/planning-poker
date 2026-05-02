export type VoteValue = 1 | 2 | 3 | 5 | 8 | 13 | 21;

export type MessageType =
  | 'JOIN'
  | 'VOTE'
  | 'REVEAL'
  | 'RESET'
  | 'SYNC_STATE'
  | 'HEARTBEAT'
  | 'DISCONNECT';

export interface BaseMessage<T extends MessageType, P> {
  type: T;
  payload: P;
  senderId: string;
  timestamp: number;
}

export interface Voter {
  id: string;
  name: string;
  vote: VoteValue | null;
  hasVoted: boolean;
  connected: boolean;
}

export interface RoomState {
  roomId: string;
  voters: Record<string, Voter>;
  kickedVoterIds: string[];
  isRevealed: boolean;
  createdAt: number;
  timerDurationMs: number | null;
  timerEndsAt: number | null;
  timerRemainingMs: number | null;
}

export type JoinMessage = BaseMessage<'JOIN', { name: string; voterId: string }>;
export type VoteMessage = BaseMessage<'VOTE', { vote: VoteValue }>;
export type RevealMessage = BaseMessage<'REVEAL', Record<string, never>>;
export type ResetMessage = BaseMessage<'RESET', Record<string, never>>;
export type HeartbeatMessage = BaseMessage<'HEARTBEAT', Record<string, never>>;
export type DisconnectMessage = BaseMessage<'DISCONNECT', { peerId: string }>;
export type SyncStateMessage = BaseMessage<'SYNC_STATE', { roomState: RoomState }>;

export type PeerMessage =
  | JoinMessage
  | VoteMessage
  | RevealMessage
  | ResetMessage
  | HeartbeatMessage
  | DisconnectMessage
  | SyncStateMessage;
