'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppButton } from '@/components/atoms/app-button';
import { SurfaceCard } from '@/components/atoms/surface-card';
import { CountdownBadge } from '@/components/molecules/countdown-badge';
import { SessionHeader } from '@/components/molecules/session-header';
import { CardDeck } from '@/components/organisms/card-deck';
import { ParticipantList } from '@/components/organisms/participant-list';
import { CountdownClockCard } from '@/components/organisms/countdown-clock-card';
import { useVoterPageState } from '@/hooks/use-voter-page-state';
import { useVoterRoom } from '@/hooks/use-voter-room';

export default function VoterPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setIsMounted(true);
  }, []);

  const params = isMounted ? new URLSearchParams(window.location.search) : null;
  const roomId = (params?.get('roomId') ?? '').toUpperCase();
  const name = params?.get('name') ?? '';

  const {
    roomState,
    voterId,
    pendingVote,
    hostClockOffsetMs,
    status,
    error,
    connectToRoom,
    reconnect,
    castVote,
  } = useVoterRoom();

  const { remainingMs, progress, selectedVote, hasVoted, canCastVote, isTimeUp } =
    useVoterPageState({
      roomState,
      voterId,
      pendingVote,
      status,
      hostClockOffsetMs,
    });

  useEffect(() => {
    if (!roomId || !name) return;
    connectToRoom(roomId, name);
  }, [connectToRoom, roomId, name]);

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
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 px-4 py-6">
      <SessionHeader
        tag="Voter Room"
        title={roomId}
        subtitle={name}
        status={status}
        error={error}
      />

      {(status === 'Error' || status === 'Disconnected') && (
        <AppButton onClick={reconnect}>
          <span className="material-symbols-outlined" aria-hidden="true">
            refresh
          </span>
          Reconnect
        </AppButton>
      )}

      <CountdownBadge remainingMs={remainingMs} className="md:hidden" />

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_300px] md:items-start">
        <div className="flex flex-col gap-4">
          <SurfaceCard className="p-6">
            <h2 className="text-h2 text-on-surface">Pick your estimate</h2>
            <p className="mt-1 text-body-md text-on-surface-variant">
              Votes stay hidden until the host reveals results.
            </p>
            <div className="mt-4">
              <CardDeck
                selectedVote={selectedVote}
                onSelect={(vote) => {
                  castVote(vote);
                }}
                disabled={!canCastVote}
              />
            </div>
            {hasVoted && !roomState?.isRevealed && (
              <p className="mt-3 text-sm font-semibold text-primary">
                Vote sent. Waiting for reveal.
              </p>
            )}
            {isTimeUp && (
              <p className="mt-3 text-sm font-semibold text-error">
                Time is up. Voting is closed for this round.
              </p>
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
        </div>

        <CountdownClockCard remainingMs={remainingMs} progress={progress} />
      </div>
    </main>
  );
}
