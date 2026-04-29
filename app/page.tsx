import Link from 'next/link';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center gap-6 px-5 py-10">
      <div className="surface-card p-8 text-center shadow-sm">
        <p className="eyebrow">Planning Poker</p>
        <h1 className="mt-2 text-h1 leading-tight text-on-surface">Estimate Together</h1>
        <p className="mt-3 text-body-md text-on-surface-variant">
          Host a quick room or join an existing one with a room code.
        </p>
      </div>

      <Link href="/host" className="btn-primary text-center">
        Host a Session
      </Link>
      <Link href="/join" className="btn-secondary text-center">
        Join a Session
      </Link>

      <p className="text-center text-sm text-outline">
        No login required. Room exists only while host is connected.
      </p>
    </main>
  );
}
