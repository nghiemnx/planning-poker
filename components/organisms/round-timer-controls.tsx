import { AppButton } from '@/components/atoms/app-button';

type RoundTimerControlsProps = {
  isTimerRunning: boolean;
  canStartTimer: boolean;
  startPauseLabel: string;
  onStartPause: () => void;
  onReset: () => void;
  onEndRound: () => void;
  className?: string;
};

export const RoundTimerControls = ({
  isTimerRunning,
  canStartTimer,
  startPauseLabel,
  onStartPause,
  onReset,
  onEndRound,
  className,
}: RoundTimerControlsProps) => (
  <div className={className}>
    <AppButton onClick={onStartPause} disabled={!isTimerRunning && !canStartTimer}>
      <span className="material-symbols-outlined" aria-hidden="true">
        {isTimerRunning ? 'pause_circle' : 'play_circle'}
      </span>
      {startPauseLabel}
    </AppButton>
    <AppButton variant="secondary" onClick={onReset}>
      <span className="material-symbols-outlined" aria-hidden="true">
        timer
      </span>
      Reset Time
    </AppButton>
    <AppButton variant="ghost" onClick={onEndRound}>
      <span className="material-symbols-outlined" aria-hidden="true">
        stop_circle
      </span>
      End Round
    </AppButton>
  </div>
);
