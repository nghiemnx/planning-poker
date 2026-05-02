'use client';

import { useEffect, useState } from 'react';

export const useCountdown = (
  endsAt: number | null,
  remainingMs: number | null,
  clockOffsetMs = 0
) => {
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!endsAt) return;

    const timeoutId = window.setTimeout(() => {
      setNow(Date.now());
    }, 0);
    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [endsAt]);

  if (!endsAt) return remainingMs;
  return Math.max(0, endsAt - (now + clockOffsetMs));
};

export const formatCountdown = (remainingMs: number | null): string => {
  if (remainingMs === null) return '--:--';

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};
