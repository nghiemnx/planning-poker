'use client';

import { VoteCard } from '@/components/atoms/vote-card';
import { FIBONACCI_CARDS } from '@/lib/constants';
import { VoteValue } from '@/lib/types';

type CardDeckProps = {
  selectedVote: VoteValue | null;
  disabled?: boolean;
  onSelect: (vote: VoteValue) => void;
};

export const CardDeck = ({ selectedVote, disabled, onSelect }: CardDeckProps) => (
  <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
    {FIBONACCI_CARDS.map((value) => (
      <VoteCard
        key={value}
        value={value}
        selected={selectedVote === value}
        disabled={disabled}
        onSelect={onSelect}
      />
    ))}
  </div>
);
