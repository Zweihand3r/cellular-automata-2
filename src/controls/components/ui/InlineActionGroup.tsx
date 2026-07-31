import type {
  ButtonHTMLAttributes,
  ReactNode,
} from 'react';
import './InlineActionGroup.css';

export function InlineActionGroup({
  ariaLabel,
  children,
}: {
  ariaLabel: string;
  children: ReactNode;
}) {
  return (
    <span
      aria-label={ariaLabel}
      className="inline-action-group"
      role="group"
    >
      {children}
    </span>
  );
}

export function InlineActionButton({
  children,
  className,
  ...buttonProps
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const classes = ['inline-action-button', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...buttonProps}
      type="button"
      className={classes}
    >
      {children}
    </button>
  );
}
