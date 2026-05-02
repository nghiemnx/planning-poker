import { ReactNode } from 'react';
import { SurfaceCard } from '@/components/atoms/surface-card';
import { cn } from '@/lib/cn';
import { formatCountdown } from '@/hooks/use-countdown';

type CountdownClockCardProps = {
  remainingMs: number | null;
  progress?: number;
  compact?: boolean;
  className?: string;
  children?: ReactNode;
};

export const CountdownClockCard = ({
  remainingMs,
  progress,
  compact,
  className,
  children,
}: CountdownClockCardProps) => {
  const countdownLabel = formatCountdown(remainingMs);
  const clampedProgress =
    typeof progress === 'number' ? Math.max(0, Math.min(1, progress)) : undefined;
  const isHigh = clampedProgress === undefined || clampedProgress > 2 / 3;
  const isMedium =
    clampedProgress !== undefined && clampedProgress > 1 / 3 && clampedProgress <= 2 / 3;
  const dialColorToken = isHigh
    ? 'var(--dial-color-high)'
    : isMedium
      ? 'var(--dial-color-medium)'
      : 'var(--dial-color-low)';
  const countdownLabelColorClass = isHigh
    ? 'text-primary-container'
    : isMedium
      ? 'text-tertiary-container'
      : 'text-error';
  const dialStyle =
    clampedProgress !== undefined
      ? {
          background: `conic-gradient(${dialColorToken} ${clampedProgress * 360}deg, var(--dial-color-track) 0deg)`,
        }
      : undefined;

  return (
    <SurfaceCard className={cn('sticky top-6 hidden p-6 md:block', className)}>
      <p className="text-label-caps text-outline">Countdown Clock</p>
      <div
        className={cn(
          'mx-auto mt-4 grid place-items-center rounded-full transition-colors duration-500',
          compact ? 'h-52 w-52' : 'h-56 w-56',
          clampedProgress === undefined &&
            'border-14 border-primary-fixed-dim bg-surface-container-lowest'
        )}
        style={dialStyle}
      >
        <div
          className={cn(
            'grid place-items-center rounded-full bg-surface-container-lowest',
            compact ? 'h-40 w-40' : 'h-44 w-44'
          )}
        >
          <p className={cn('tabular-nums text-5xl font-black', countdownLabelColorClass)}>
            {countdownLabel}
          </p>
        </div>
      </div>

      {children}
    </SurfaceCard>
  );
};
