'use client';

import { useMemo } from 'react';
import { useCountdown } from '@/hooks/use-countdown';
import { countVoted } from '@/lib/room-state';
import { RoomState } from '@/lib/types';

type UseHostPageStateArgs = {
  roomState: RoomState | null;
  remainingTimerMs: number | null;
  isTimerRunning: boolean;
  timerMinutesInput: string;
  startRoundTimer: () => void;
  stopRoundTimer: () => void;
};

export const useHostPageState = ({
  roomState,
  remainingTimerMs,
  isTimerRunning,
  timerMinutesInput,
  startRoundTimer,
  stopRoundTimer,
}: UseHostPageStateArgs) => {
  const shareUrl = useMemo(() => {
    if (!roomState || typeof window === 'undefined') return '';
    return `${window.location.origin}/join?roomId=${roomState.roomId}`;
  }, [roomState]);

  const votedCount = roomState ? countVoted(roomState) : 0;
  const totalCount = roomState ? Object.keys(roomState.voters).length : 0;
  const remainingMs = useCountdown(roomState?.timerEndsAt ?? null, remainingTimerMs);
  const progress =
    roomState?.timerDurationMs && remainingMs !== null
      ? Math.max(0, Math.min(1, remainingMs / roomState.timerDurationMs))
      : 0;

  const parsedMinutes = Number(timerMinutesInput);
  const safeMinutes = Number.isFinite(parsedMinutes) ? Math.max(0.25, parsedMinutes) : 1;
  const timerDurationMs = Math.round(safeMinutes * 60 * 1000);
  const canStartTimer = !isTimerRunning && (remainingMs ?? 0) > 0;
  const startPauseLabel = isTimerRunning ? 'Pause' : 'Start';
  const startPauseAction = isTimerRunning ? stopRoundTimer : startRoundTimer;

  return {
    shareUrl,
    votedCount,
    totalCount,
    remainingMs,
    progress,
    timerDurationMs,
    canStartTimer,
    startPauseLabel,
    startPauseAction,
  };
};
