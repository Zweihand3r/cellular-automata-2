import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary';

export type ButtonProps = {
  children?: ReactNode;
  icon?: ReactNode;
  fullWidth?: boolean;
  variant?: ButtonVariant;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;

export function Button({
  children,
  className,
  fullWidth = false,
  icon,
  variant = 'secondary',
  ...buttonProps
}: ButtonProps) {
  const isIconOnly = icon && !children;
  const classes = [
    'control-button',
    `is-${variant}`,
    fullWidth ? 'is-full-width' : '',
    isIconOnly ? 'is-icon-only' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...buttonProps}
      type="button"
      className={classes}
    >
      {icon}
      {children}
    </button>
  );
}
