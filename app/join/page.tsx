'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { JoinSessionForm } from '@/components/organisms/join-session-form';
import { LOCAL_STORAGE_KEYS } from '@/lib/constants';

export default function JoinPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');

  useEffect(() => {
    const savedName = window.localStorage.getItem(LOCAL_STORAGE_KEYS.voterName) ?? '';
    const params = new URLSearchParams(window.location.search);
    const queryRoomId = params.get('roomId') ?? '';

    /* eslint-disable react-hooks/set-state-in-effect */
    setName(savedName);
    setRoomId(queryRoomId.toUpperCase());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !roomId.trim()) return;

    window.localStorage.setItem(LOCAL_STORAGE_KEYS.voterName, name.trim());
    window.localStorage.setItem(LOCAL_STORAGE_KEYS.voterRoomId, roomId.trim().toUpperCase());
    router.push(
      `/voter?roomId=${encodeURIComponent(roomId.trim().toUpperCase())}&name=${encodeURIComponent(
        name.trim()
      )}`
    );
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-5 py-8">
      <JoinSessionForm
        name={name}
        roomId={roomId}
        onSubmit={submit}
        onNameChange={setName}
        onRoomIdChange={(value) => setRoomId(value.toUpperCase())}
      />

      <Link href="/host" className="mt-4 text-center text-sm font-semibold text-secondary">
        Need to host instead?
      </Link>
    </main>
  );
}
