// Generates a UUID v4 string (RFC4122 compliant)
export function generateVoterId(): string {
  // This implementation is compatible with browsers supporting crypto.getRandomValues
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)
  );
}

export function generateRoomId(): string {
  const chunk = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `ROOM-${chunk}`;
}
