import { FormEventHandler } from 'react';
import { AppButton } from '@/components/atoms/app-button';
import { SurfaceCard } from '@/components/atoms/surface-card';
import { LabeledInput } from '@/components/molecules/labeled-input';

type JoinSessionFormProps = {
  name: string;
  roomId: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onNameChange: (value: string) => void;
  onRoomIdChange: (value: string) => void;
};

export const JoinSessionForm = ({
  name,
  roomId,
  onSubmit,
  onNameChange,
  onRoomIdChange,
}: JoinSessionFormProps) => (
  <SurfaceCard className="p-8">
    <form onSubmit={onSubmit} className="space-y-4">
      <h1 className="text-h1 text-on-surface">Join Session</h1>
      <p className="text-body-md text-on-surface-variant">Enter your display name and room code.</p>

      <LabeledInput
        id="name"
        label="Display Name"
        value={name}
        onChange={onNameChange}
        placeholder="Alex"
      />

      <LabeledInput
        id="roomId"
        label="Room Code"
        value={roomId}
        onChange={onRoomIdChange}
        placeholder="ROOM-ABC123"
        className="uppercase tracking-wide"
      />

      <AppButton className="w-full" type="submit">
        <span className="material-symbols-outlined" aria-hidden="true">
          login
        </span>
        Join Room
      </AppButton>
    </form>
  </SurfaceCard>
);
