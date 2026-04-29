import { ButtonHTMLAttributes } from 'react';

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
  <button className={`${variantClass[variant]} ${className ?? ''}`.trim()} {...rest}>
    {children}
  </button>
);
