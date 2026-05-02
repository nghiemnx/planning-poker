'use client';

import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { AppButton } from '@/components/atoms/app-button';
import { SurfaceCard } from '@/components/atoms/surface-card';
import { CountdownBadge } from '@/components/molecules/countdown-badge';
import { KickConfirmModal } from '@/components/molecules/kick-confirm-modal';
import { SessionHeader } from '@/components/molecules/session-header';
import { CountdownClockCard } from '@/components/organisms/countdown-clock-card';
import { ParticipantList } from '@/components/organisms/participant-list';
import { RoundTimerControls } from '@/components/organisms/round-timer-controls';
import { useHostPageState } from '@/hooks/use-host-page-state';
import { useHostRoom } from '@/hooks/use-host-room';
import { generateRoomId } from '@/lib/id-helpers';
import { Voter } from '@/lib/types';

export default function HostPage() {
  const {
    roomState,
    savedRoomId,
    isTimerRunning,
    remainingTimerMs,
    startHosting,
    clearSavedRoom,
    startRoundTimer,
    stopRoundTimer,
    resetRoundTimer,
    endRoundTimer,
    kickParticipant,
    reveal,
    reset,
    status,
    error,
  } = useHostRoom();
  const [timerMinutesInput, setTimerMinutesInput] = useState('1');
  const [voterToKick, setVoterToKick] = useState<Voter | null>(null);

  const {
    shareUrl,
    votedCount,
    totalCount,
    remainingMs,
    progress,
    timerDurationMs,
    canStartTimer,
    startPauseLabel,
    startPauseAction,
  } = useHostPageState({
    roomState,
    remainingTimerMs,
    isTimerRunning,
    timerMinutesInput,
    startRoundTimer,
    stopRoundTimer,
  });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 px-4 py-6">
      <SessionHeader tag="Host Room" title="Session Control" status={status} error={error} />

      {!roomState && (
        <div className="flex flex-col gap-3">
          <SurfaceCard className="p-6">
            <p className="text-label-caps text-outline">Round Timer (minutes)</p>
            <input
              className="input-field mt-3"
              type="number"
              min={0.25}
              step={0.25}
              value={timerMinutesInput}
              onChange={(event) => setTimerMinutesInput(event.target.value)}
              aria-label="Round timer in minutes"
            />
          </SurfaceCard>
          {savedRoomId && (
            <AppButton onClick={() => startHosting(savedRoomId)}>
              <span className="material-symbols-outlined" aria-hidden="true">
                restore
              </span>
              Rejoin {savedRoomId}
            </AppButton>
          )}
          <AppButton
            variant={savedRoomId ? 'ghost' : 'primary'}
            onClick={() => {
              clearSavedRoom();
              startHosting(generateRoomId(), timerDurationMs);
            }}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              add_circle
            </span>
            Create New Room
          </AppButton>
        </div>
      )}

      {roomState && (
        <>
          <CountdownBadge remainingMs={remainingMs} className="md:hidden" />

          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_320px] md:items-start">
            <div className="flex flex-col gap-4">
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
                  <span className="material-symbols-outlined" aria-hidden="true">
                    visibility
                  </span>
                  Reveal Votes
                </AppButton>
                <AppButton variant="ghost" onClick={reset}>
                  <span className="material-symbols-outlined" aria-hidden="true">
                    restart_alt
                  </span>
                  Reset Round
                </AppButton>
              </div>

              <RoundTimerControls
                className="grid gap-3 md:hidden md:grid-cols-3"
                isTimerRunning={isTimerRunning}
                canStartTimer={canStartTimer}
                startPauseLabel={startPauseLabel}
                onStartPause={startPauseAction}
                onReset={resetRoundTimer}
                onEndRound={endRoundTimer}
              />

              <SurfaceCard className="p-6">
                <h2 className="text-h2 text-on-surface">Participants</h2>
                <div className="mt-4">
                  <ParticipantList
                    roomState={roomState}
                    showVotes={roomState.isRevealed}
                    onKick={(voter) => setVoterToKick(voter)}
                  />
                </div>
              </SurfaceCard>
            </div>

            <CountdownClockCard remainingMs={remainingMs} progress={progress}>
              <RoundTimerControls
                className="mt-5 grid gap-3"
                isTimerRunning={isTimerRunning}
                canStartTimer={canStartTimer}
                startPauseLabel={startPauseLabel}
                onStartPause={startPauseAction}
                onReset={resetRoundTimer}
                onEndRound={endRoundTimer}
              />
            </CountdownClockCard>
          </div>

          <KickConfirmModal
            voter={voterToKick}
            onCancel={() => setVoterToKick(null)}
            onConfirm={(voterId) => {
              kickParticipant(voterId);
              setVoterToKick(null);
            }}
          />
        </>
      )}
    </main>
  );
}
