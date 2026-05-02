import { ParticipantRow } from '@/components/molecules/participant-row';
import { RoomState, Voter } from '@/lib/types';

type ParticipantListProps = {
  roomState: RoomState;
  showVotes: boolean;
  onKick?: (voter: Voter) => void;
};

export const ParticipantList = ({ roomState, showVotes, onKick }: ParticipantListProps) => {
  const voters = Object.values(roomState.voters);

  return (
    <div className="space-y-3">
      {voters.length === 0 && <p className="empty-state-card">Waiting for players to join.</p>}
      {voters.map((voter) => (
        <ParticipantRow key={voter.id} voter={voter} showVotes={showVotes} onKick={onKick} />
      ))}
    </div>
  );
};
