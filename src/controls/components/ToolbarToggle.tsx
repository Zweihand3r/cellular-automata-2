import type { ReactNode } from 'react';
import type { TooltipAction } from './FloatingTooltip';
import { ToolbarButton } from './ToolbarButton';
import './ToolbarToggle.css';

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
  tooltipActions?: TooltipAction[];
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
  tooltipActions,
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
      tooltipActions={tooltipActions}
      onClick={onToggle}
    >
      {pressed && pressedChildren ? pressedChildren : children}
    </ToolbarButton>
  );
}
