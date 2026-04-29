import { RoomState, VoteValue } from "@/lib/types";

export const createRoomState = (roomId: string): RoomState => ({
  roomId,
  voters: {},
  isRevealed: false,
  createdAt: Date.now(),
});

export const upsertVoter = (
  state: RoomState,
  voterId: string,
  name: string,
): RoomState => ({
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

export const setVoterDisconnected = (
  state: RoomState,
  voterId: string,
): RoomState => {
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

export const setVote = (
  state: RoomState,
  voterId: string,
  vote: VoteValue,
): RoomState => {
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
    ]),
  );

  return {
    ...state,
    voters: nextVoters,
    isRevealed: false,
  };
};

export const countVoted = (state: RoomState): number =>
  Object.values(state.voters).filter((voter) => voter.hasVoted).length;

export const sortedVoters = (state: RoomState) =>
  Object.values(state.voters).sort((a, b) => a.name.localeCompare(b.name));
