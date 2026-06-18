import type { ReactNode } from 'react';
import { IconButton } from './IconButton';

export type ToggleIconButtonProps = {
  children: ReactNode;
  label: string;
  onToggle: () => void;
  pressed: boolean;
  pressedLabel: string;
  className?: string;
  disabled?: boolean;
  pressedChildren?: ReactNode;
  size?: number | string;
};

export function ToggleIconButton({
  children,
  className,
  disabled = false,
  label,
  onToggle,
  pressed,
  pressedChildren,
  pressedLabel,
  size,
}: ToggleIconButtonProps) {
  const activeLabel = pressed ? pressedLabel : label;
  const activeClassName = [
    'toggle-icon-button',
    pressed ? 'is-pressed' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <IconButton
      ariaPressed={pressed}
      className={activeClassName}
      disabled={disabled}
      label={activeLabel}
      size={size}
      onClick={onToggle}
    >
      {pressed && pressedChildren ? pressedChildren : children}
    </IconButton>
  );
}
