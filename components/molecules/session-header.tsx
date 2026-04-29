import { SurfaceCard } from '@/components/atoms/surface-card';

type SessionHeaderProps = {
  tag: string;
  title: string;
  subtitle?: string;
  status: string;
  error?: string | null;
};

export const SessionHeader = ({ tag, title, subtitle, status, error }: SessionHeaderProps) => (
  <SurfaceCard className="p-6">
    <p className="eyebrow">{tag}</p>
    <h1 className="mt-2 text-h1 text-on-surface">{title}</h1>
    {subtitle && <p className="mt-2 text-body-md text-on-surface-variant">{subtitle}</p>}
    <p className="mt-1 text-body-md text-on-surface-variant">Status: {status}</p>
    {error && <p className="mt-2 text-sm text-error">{error}</p>}
  </SurfaceCard>
);
