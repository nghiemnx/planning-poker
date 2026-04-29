'use client';

import { useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { AppButton } from '@/components/atoms/app-button';
import { SurfaceCard } from '@/components/atoms/surface-card';
import { SessionHeader } from '@/components/molecules/session-header';
import { ParticipantList } from '@/components/organisms/participant-list';
import { useHostRoom } from '@/hooks/use-host-room';
import { countVoted } from '@/lib/room-state';

const createRoomId = () => {
  const chunk = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `ROOM-${chunk}`;
};

export default function HostPage() {
  const { roomState, startHosting, reveal, reset, status, error } = useHostRoom();

  const shareUrl = useMemo(() => {
    if (!roomState || typeof window === 'undefined') return '';
    return `${window.location.origin}/join?roomId=${roomState.roomId}`;
  }, [roomState]);

  const votedCount = roomState ? countVoted(roomState) : 0;
  const totalCount = roomState ? Object.keys(roomState.voters).length : 0;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-4 px-4 py-6">
      <SessionHeader tag="Host Room" title="Session Control" status={status} error={error} />

      {!roomState && (
        <AppButton onClick={() => startHosting(createRoomId())}>Create Room</AppButton>
      )}

      {roomState && (
        <>
          <SurfaceCard className="grid gap-4 p-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-label-caps text-outline">Room Code</p>
              <p className="mt-1 text-h2 text-on-surface">{roomState.roomId}</p>
              <p className="mt-3 break-all text-body-md text-on-surface-variant">{shareUrl}</p>
              <p className="mt-3 text-sm font-semibold text-primary">
                {votedCount}/{totalCount} voted
              </p>
            </div>
            {shareUrl && <QRCodeSVG value={shareUrl} size={120} />}
          </SurfaceCard>

          <div className="grid gap-3 md:grid-cols-2">
            <AppButton onClick={reveal} disabled={roomState.isRevealed || votedCount === 0}>
              Reveal Votes
            </AppButton>
            <AppButton variant="ghost" onClick={reset}>
              Reset Round
            </AppButton>
          </div>

          <SurfaceCard className="p-6">
            <h2 className="text-h2 text-on-surface">Participants</h2>
            <div className="mt-4">
              <ParticipantList roomState={roomState} showVotes={roomState.isRevealed} />
            </div>
          </SurfaceCard>
        </>
      )}
    </main>
  );
}
