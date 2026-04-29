import { MessageType, PeerMessage } from "@/lib/types";

export const createMessage = <T extends MessageType, P>(
  type: T,
  payload: P,
  senderId: string,
): Extract<PeerMessage, { type: T }> =>
  ({
    type,
    payload,
    senderId,
    timestamp: Date.now(),
  }) as Extract<PeerMessage, { type: T }>;

export const isPeerMessage = (value: unknown): value is PeerMessage => {
  if (!value || typeof value !== "object") return false;
  const candidate = value as {
    type?: string;
    senderId?: string;
    timestamp?: number;
  };
  return (
    typeof candidate.type === "string" &&
    typeof candidate.senderId === "string" &&
    typeof candidate.timestamp === "number"
  );
};
