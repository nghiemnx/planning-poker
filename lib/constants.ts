export const FIBONACCI_CARDS = [1, 2, 3, 5, 8, 13, 21] as const;

export const HEARTBEAT_INTERVAL_MS = 1000;

export const CONNECTION_TIMEOUT_MS = 12000;

export const LOCAL_STORAGE_KEYS = {
  hostRoomId: 'planning-poker:host-room-id',
  voterName: 'planning-poker:voter-name',
  voterRoomId: 'planning-poker:voter-room-id',
} as const;
