import type { ReactNode } from 'react';
import { ToolbarButton } from './ToolbarButton';

export type ToolbarToggleProps = {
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

export function ToolbarToggle({
  children,
  className,
  disabled = false,
  label,
  onToggle,
  pressed,
  pressedChildren,
  pressedLabel,
  size,
}: ToolbarToggleProps) {
  const activeLabel = pressed ? pressedLabel : label;
  const activeClassName = [
    'toolbar-toggle',
    pressed ? 'is-pressed' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <ToolbarButton
      ariaPressed={pressed}
      className={activeClassName}
      disabled={disabled}
      label={activeLabel}
      size={size}
      onClick={onToggle}
    >
      {pressed && pressedChildren ? pressedChildren : children}
    </ToolbarButton>
  );
}
