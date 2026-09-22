import { forwardRef, type MouseEventHandler, type ReactNode } from 'react';
import type { TooltipInputHint } from './FloatingTooltip';
import { ToolbarButton } from './ToolbarButton';
import './ToolbarToggle.css';

export type ToolbarToggleProps = {
  children: ReactNode;
  label: string;
  onContextMenu?: MouseEventHandler<HTMLButtonElement>;
  onToggle: () => void;
  pressed: boolean;
  pressedLabel: string;
  className?: string;
  disabled?: boolean;
  inputHints?: readonly TooltipInputHint[];
  pressedChildren?: ReactNode;
  pressedText?: ReactNode;
  size?: number | string;
  text?: ReactNode;
};

export const ToolbarToggle = forwardRef<HTMLButtonElement, ToolbarToggleProps>(
function ToolbarToggle({
  children,
  className,
  disabled = false,
  inputHints,
  label,
  onContextMenu,
  onToggle,
  pressed,
  pressedChildren,
  pressedLabel,
  pressedText,
  size,
  text,
}: ToolbarToggleProps, ref) {
  const activeLabel = pressed ? pressedLabel : label;
  const activeText = pressed && pressedText !== undefined
    ? pressedText
    : text;
  const activeClassName = [
    'toolbar-toggle',
    pressed ? 'is-pressed' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <ToolbarButton
      ref={ref}
      ariaPressed={pressed}
      className={activeClassName}
      disabled={disabled}
      inputHints={inputHints}
      label={activeLabel}
      size={size}
      text={activeText}
      onClick={onToggle}
      onContextMenu={onContextMenu}
    >
      {pressed && pressedChildren ? pressedChildren : children}
    </ToolbarButton>
  );
});
