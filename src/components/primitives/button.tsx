import type { ButtonHTMLAttributes } from 'react';

export type OuranosButtonVariant = 'primary' | 'secondary' | 'quiet';
export type OuranosButtonSize = 'sm' | 'md' | 'lg';

export interface OuranosButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: OuranosButtonVariant;
  size?: OuranosButtonSize;
}

export function OuranosButton({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: OuranosButtonProps) {
  const classes = ['ouranos-button', `ouranos-button--${variant}`, `ouranos-button--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return <button {...props} type={type} className={classes} />;
}
