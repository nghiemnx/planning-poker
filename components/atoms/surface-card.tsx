import { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type SurfaceCardProps = HTMLAttributes<HTMLDivElement>;

export const SurfaceCard = ({ className, children, ...rest }: SurfaceCardProps) => (
  <div className={cn('surface-card', className)} {...rest}>
    {children}
  </div>
);
