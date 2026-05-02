import { RoomState, VoteValue } from '@/lib/types';

export const createRoomState = (roomId: string, timerDurationMs: number | null): RoomState => {
  return {
    roomId,
    voters: {},
    kickedVoterIds: [],
    isRevealed: false,
    createdAt: Date.now(),
    timerDurationMs,
    timerEndsAt: null,
    timerRemainingMs: timerDurationMs,
  };
};

export const upsertVoter = (state: RoomState, voterId: string, name: string): RoomState => ({
  ...state,
  voters: {
    ...state.voters,
    [voterId]: {
      id: voterId,
      name,
      vote: state.voters[voterId]?.vote ?? null,
      hasVoted: state.voters[voterId]?.hasVoted ?? false,
      connected: true,
    },
  },
});

export const setVoterDisconnected = (state: RoomState, voterId: string): RoomState => {
  const voter = state.voters[voterId];
  if (!voter) return state;
  return {
    ...state,
    voters: {
      ...state.voters,
      [voterId]: {
        ...voter,
        connected: false,
      },
    },
  };
};

export const isVoterKicked = (state: RoomState, voterId: string): boolean =>
  state.kickedVoterIds.includes(voterId);

export const kickVoter = (state: RoomState, voterId: string): RoomState => {
  if (!state.voters[voterId] && state.kickedVoterIds.includes(voterId)) return state;

  const nextVoters = { ...state.voters };
  delete nextVoters[voterId];

  return {
    ...state,
    voters: nextVoters,
    kickedVoterIds: state.kickedVoterIds.includes(voterId)
      ? state.kickedVoterIds
      : [...state.kickedVoterIds, voterId],
  };
};

export const setVote = (state: RoomState, voterId: string, vote: VoteValue): RoomState => {
  const voter = state.voters[voterId];
  if (!voter) return state;
  return {
    ...state,
    voters: {
      ...state.voters,
      [voterId]: {
        ...voter,
        vote,
        hasVoted: true,
      },
    },
  };
};

export const revealVotes = (state: RoomState): RoomState => ({
  ...state,
  isRevealed: true,
});

export const resetVotes = (state: RoomState): RoomState => {
  const nextVoters = Object.fromEntries(
    Object.entries(state.voters).map(([id, voter]) => [
      id,
      {
        ...voter,
        vote: null,
        hasVoted: false,
      },
    ])
  );

  return {
    ...state,
    voters: nextVoters,
    isRevealed: false,
  };
};

export const clearVotesForExpiredTimer = (state: RoomState): RoomState => {
  const nextVoters = Object.fromEntries(
    Object.entries(state.voters).map(([id, voter]) => [
      id,
      {
        ...voter,
        vote: null,
        hasVoted: false,
      },
    ])
  );

  return {
    ...state,
    voters: nextVoters,
    isRevealed: false,
  };
};

export const getRemainingTimerMs = (state: RoomState, now = Date.now()): number | null => {
  if (state.timerEndsAt) {
    return Math.max(0, state.timerEndsAt - now);
  }
  return state.timerRemainingMs;
};

export const isTimerExpired = (state: RoomState, now = Date.now()): boolean => {
  const remaining = getRemainingTimerMs(state, now);
  return remaining !== null && remaining <= 0;
};

export const isTimerRunning = (state: RoomState): boolean => state.timerEndsAt !== null;

export const startTimer = (state: RoomState, now = Date.now()): RoomState => {
  if (state.timerEndsAt) return state;
  if (state.timerRemainingMs === null || state.timerRemainingMs <= 0) return state;
  return {
    ...state,
    timerEndsAt: now + state.timerRemainingMs,
  };
};

export const stopTimer = (state: RoomState, now = Date.now()): RoomState => {
  if (!state.timerEndsAt) return state;
  return {
    ...state,
    timerEndsAt: null,
    timerRemainingMs: Math.max(0, state.timerEndsAt - now),
  };
};

export const resetTimer = (state: RoomState): RoomState => ({
  ...state,
  timerEndsAt: null,
  timerRemainingMs: state.timerDurationMs,
});

export const endTimerAndClearVotes = (state: RoomState): RoomState => {
  const next = clearVotesForExpiredTimer(state);
  return {
    ...next,
    timerEndsAt: null,
    timerRemainingMs: 0,
  };
};

export const countVoted = (state: RoomState): number =>
  Object.values(state.voters).filter((voter) => voter.hasVoted).length;

export const markAllVotersDisconnected = (state: RoomState): RoomState => ({
  ...state,
  voters: Object.fromEntries(
    Object.entries(state.voters).map(([id, voter]) => [id, { ...voter, connected: false }])
  ),
});

export const sortedVoters = (state: RoomState) =>
  Object.values(state.voters).sort((a, b) => a.name.localeCompare(b.name));
