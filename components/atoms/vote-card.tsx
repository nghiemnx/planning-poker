'use client';

import { motion } from 'framer-motion';
import { VoteValue } from '@/lib/types';

type VoteCardProps = {
  value: VoteValue;
  selected: boolean;
  disabled?: boolean;
  onSelect: (vote: VoteValue) => void;
};

export const VoteCard = ({ value, selected, disabled, onSelect }: VoteCardProps) => (
  <motion.button
    whileTap={{ scale: 0.95 }}
    whileHover={disabled ? undefined : { scale: 1.05 }}
    disabled={disabled}
    onClick={() => onSelect(value)}
    className={[
      'h-20 rounded-3xl border-2 border-b-[6px] text-2xl font-bold transition',
      'disabled:cursor-not-allowed disabled:opacity-50',
      selected
        ? 'border-primary border-b-2 bg-primary-container text-on-primary translate-y-1'
        : 'border-surface-container-highest border-b-surface-dim bg-surface-container-lowest text-on-surface',
    ].join(' ')}
  >
    {value}
  </motion.button>
);
