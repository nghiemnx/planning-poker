'use client';

import { useMemo } from 'react';
import { useCountdown } from '@/hooks/use-countdown';
import { RoomState, VoteValue, Voter } from '@/lib/types';

type UseVoterPageStateArgs = {
  roomState: RoomState | null;
  voterId: string;
  pendingVote: VoteValue | null;
  status: string;
  hostClockOffsetMs: number;
};

type UseVoterPageStateResult = {
  remainingMs: number | null;
  progress?: number;
  self: Voter | null;
  selectedVote: VoteValue | null;
  hasVoted: boolean;
  canCastVote: boolean;
  isTimeUp: boolean;
};

export const useVoterPageState = ({
  roomState,
  voterId,
  pendingVote,
  status,
  hostClockOffsetMs,
}: UseVoterPageStateArgs): UseVoterPageStateResult => {
  const remainingMs = useCountdown(
    roomState?.timerEndsAt ?? null,
    roomState?.timerRemainingMs ?? null,
    hostClockOffsetMs
  );
  const progress =
    roomState?.timerDurationMs && remainingMs !== null
      ? Math.max(0, Math.min(1, remainingMs / roomState.timerDurationMs))
      : undefined;

  const self = useMemo(() => {
    if (!roomState || !voterId) return null;
    return roomState.voters[voterId] ?? null;
  }, [roomState, voterId]);

  const isRoundClosed = roomState?.timerEndsAt === null && roomState?.timerRemainingMs === 0;
  const selectedVote = pendingVote ?? self?.vote ?? null;
  const hasVoted = Boolean(pendingVote !== null || self?.hasVoted);
  const canCastVote = status === 'Connected' && !roomState?.isRevealed && !isRoundClosed;
  const isTimeUp = Boolean(isRoundClosed && !hasVoted);

  return {
    remainingMs,
    progress,
    self,
    selectedVote,
    hasVoted,
    canCastVote,
    isTimeUp,
  };
};
