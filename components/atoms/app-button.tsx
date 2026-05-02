import { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const variantClass: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
};

export const AppButton = ({
  variant = 'primary',
  className,
  children,
  ...rest
}: AppButtonProps) => (
  <button
    className={cn(
      variantClass[variant],
      'inline-flex items-center justify-center gap-2',
      className
    )}
    {...rest}
  >
    {children}
  </button>
);
