import type { ReactNode } from 'react';
import { Button, type ButtonProps } from './Button';
import { Toggle, type ToggleProps } from './Toggle';
import './ButtonGroup.css';

export type ButtonGroupProps = {
  children: ReactNode;
  ariaLabel?: string;
  className?: string;
  fullWidth?: boolean;
  sizing?: 'content' | 'equal';
};

export function ButtonGroup({
  ariaLabel,
  children,
  className,
  fullWidth = false,
  sizing = 'equal',
}: ButtonGroupProps) {
  const classes = [
    'button-group',
    fullWidth ? 'is-full-width' : '',
    sizing === 'content' ? 'is-content-sized' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      role="group"
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}

export function ButtonGroupButton(props: ButtonProps) {
  return <Button {...props} />;
}

export function ButtonGroupToggle(props: ToggleProps) {
  return <Toggle {...props} />;
}
