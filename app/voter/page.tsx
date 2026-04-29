'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { SurfaceCard } from '@/components/atoms/surface-card';
import { SessionHeader } from '@/components/molecules/session-header';
import { CardDeck } from '@/components/organisms/card-deck';
import { ParticipantList } from '@/components/organisms/participant-list';
import { useVoterRoom } from '@/hooks/use-voter-room';
import { VoteValue } from '@/lib/types';

export default function VoterPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setIsMounted(true);
  }, []);

  const params = isMounted ? new URLSearchParams(window.location.search) : null;
  const roomId = (params?.get('roomId') ?? '').toUpperCase();
  const name = params?.get('name') ?? '';

  const { roomState, status, error, connectToRoom, castVote } = useVoterRoom();
  const [selectedVote, setSelectedVote] = useState<VoteValue | null>(null);

  useEffect(() => {
    if (!roomId || !name) return;
    connectToRoom(roomId, name);
  }, [connectToRoom, roomId, name]);

  const self = useMemo(() => {
    if (!roomState) return null;
    return Object.values(roomState.voters).find((voter) => voter.name === name);
  }, [roomState, name]);

  if (!isMounted) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center gap-4 px-5 py-8">
        <SurfaceCard className="p-6 text-on-surface-variant">Loading session...</SurfaceCard>
      </main>
    );
  }

  if (!roomId || !name) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center gap-4 px-5 py-8">
        <SurfaceCard className="p-6 text-on-surface-variant">
          Missing name or room code.
        </SurfaceCard>
        <Link href="/join" className="btn-secondary w-full text-center">
          Go to Join Screen
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-4 px-4 py-6">
      <SessionHeader
        tag="Voter Room"
        title={roomId}
        subtitle={name}
        status={status}
        error={error}
      />

      <SurfaceCard className="p-6">
        <h2 className="text-h2 text-on-surface">Pick your estimate</h2>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Votes stay hidden until the host reveals results.
        </p>
        <div className="mt-4">
          <CardDeck
            selectedVote={selectedVote}
            onSelect={(vote) => {
              setSelectedVote(vote);
              castVote(vote);
            }}
            disabled={roomState?.isRevealed}
          />
        </div>
        {self?.hasVoted && !roomState?.isRevealed && (
          <p className="mt-3 text-sm font-semibold text-primary">Vote sent. Waiting for reveal.</p>
        )}
      </SurfaceCard>

      {roomState && (
        <SurfaceCard className="p-6">
          <h2 className="text-h2 text-on-surface">Team Status</h2>
          <div className="mt-4">
            <ParticipantList roomState={roomState} showVotes={roomState.isRevealed} />
          </div>
        </SurfaceCard>
      )}
    </main>
  );
}
