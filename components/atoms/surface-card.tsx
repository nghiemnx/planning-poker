import { HTMLAttributes } from 'react';

type SurfaceCardProps = HTMLAttributes<HTMLDivElement>;

export const SurfaceCard = ({ className, children, ...rest }: SurfaceCardProps) => (
  <div className={`surface-card ${className ?? ''}`.trim()} {...rest}>
    {children}
  </div>
);
