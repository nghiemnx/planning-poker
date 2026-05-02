import { formatCountdown } from '@/hooks/use-countdown';
import { cn } from '@/lib/cn';

type CountdownBadgeProps = {
  remainingMs: number | null;
  className?: string;
};

export const CountdownBadge = ({ remainingMs, className }: CountdownBadgeProps) => {
  const countdownLabel = formatCountdown(remainingMs);

  return (
    <div
      className={cn(
        'fixed right-3 top-3 z-20 rounded-full border-2 border-outline-variant bg-surface-container-low px-3 py-2 shadow-md',
        className
      )}
    >
      <p className="text-xs font-bold tracking-wide text-outline">TIME</p>
      <p className="tabular-nums text-lg font-black text-secondary">{countdownLabel}</p>
    </div>
  );
};
