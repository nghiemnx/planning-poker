'use client';

import { createPortal } from 'react-dom';
import { AppButton } from '@/components/atoms/app-button';
import { SurfaceCard } from '@/components/atoms/surface-card';
import { Voter } from '@/lib/types';

type KickConfirmModalProps = {
  voter: Voter | null;
  onCancel: () => void;
  onConfirm: (voterId: string) => void;
};

export const KickConfirmModal = ({ voter, onCancel, onConfirm }: KickConfirmModalProps) => {
  if (typeof document === 'undefined' || !voter) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
      <SurfaceCard className="w-full max-w-md p-6">
        <p className="text-h3 text-on-surface">Confirm Kick</p>
        <p className="mt-2 text-body-md text-on-surface-variant">
          Remove <span className="font-bold text-on-surface">{voter.name}</span> from this session?
        </p>
        <p className="mt-1 text-sm text-outline">
          They will be disconnected and cannot rejoin this room.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <AppButton variant="ghost" onClick={onCancel}>
            Cancel
          </AppButton>
          <AppButton onClick={() => onConfirm(voter.id)}>Kick User</AppButton>
        </div>
      </SurfaceCard>
    </div>,
    document.body
  );
};
