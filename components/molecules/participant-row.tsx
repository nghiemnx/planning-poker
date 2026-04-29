import { Voter } from '@/lib/types';

type ParticipantRowProps = {
  voter: Voter;
  showVotes: boolean;
};

export const ParticipantRow = ({ voter, showVotes }: ParticipantRowProps) => (
  <div className="participant-row">
    <div>
      <p className="text-base font-semibold text-on-surface">{voter.name}</p>
      <p className="text-xs uppercase tracking-wide text-outline">
        {voter.connected ? 'Connected' : 'Disconnected'}
      </p>
    </div>
    <div className="text-right">
      {!showVotes && (
        <span className="rounded-full bg-chip-wait-bg px-3 py-1 text-xs font-semibold text-chip-wait-text">
          {voter.hasVoted ? 'Voted' : 'Thinking'}
        </span>
      )}
      {showVotes && (
        <span className="rounded-full bg-chip-ok-bg px-3 py-1 text-sm font-bold text-chip-ok-text">
          {voter.vote ?? '-'}
        </span>
      )}
    </div>
  </div>
);
