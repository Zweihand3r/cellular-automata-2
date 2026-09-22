import type { LucideIcon } from 'lucide-react';
import { useControlTooltip } from '../../hooks/useControlTooltip';
import { FloatingTooltip } from './FloatingTooltip';
import './InlineIconToggle.css';

export type InlineIconToggleProps = {
  icon: LucideIcon;
  label: string;
  onToggle: () => void;
  pressed: boolean;
  pressedLabel: string;
  className?: string;
  disabled?: boolean;
  pressedIcon?: LucideIcon;
};

export function InlineIconToggle({
  className,
  disabled = false,
  icon: Icon,
  label,
  onToggle,
  pressed,
  pressedIcon,
  pressedLabel,
}: InlineIconToggleProps) {
  const {
    anchorRef: buttonRef,
    hideTooltip,
    isTooltipVisible,
    setAnchorRef: setButtonRef,
    showTooltip,
  } = useControlTooltip<HTMLButtonElement>({ disabled });
  const ActiveIcon = pressed && pressedIcon ? pressedIcon : Icon;
  const activeLabel = pressed ? pressedLabel : label;
  const classes = [
    'inline-icon-toggle',
    pressed ? 'is-pressed' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <button
        ref={setButtonRef}
        type="button"
        aria-label={activeLabel}
        aria-pressed={pressed}
        className={classes}
        disabled={disabled}
        title={activeLabel}
        onBlur={hideTooltip}
        onClick={() => {
          hideTooltip();
          onToggle();
        }}
        onContextMenu={hideTooltip}
        onFocus={showTooltip}
        onPointerEnter={showTooltip}
        onPointerLeave={hideTooltip}
      >
        <ActiveIcon size={14} strokeWidth={2.45} />
      </button>
      <FloatingTooltip
        anchorRef={buttonRef}
        label={activeLabel}
        visible={isTooltipVisible}
      />
    </>
  );
}
