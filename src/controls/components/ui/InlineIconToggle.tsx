import type { LucideIcon } from 'lucide-react';
import { useRef, useState } from 'react';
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
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const ActiveIcon = pressed && pressedIcon ? pressedIcon : Icon;
  const activeLabel = pressed ? pressedLabel : label;
  const classes = [
    'inline-icon-toggle',
    pressed ? 'is-pressed' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltip = () => {
    if (!buttonRef.current?.matches(':disabled')) {
      setIsTooltipVisible(true);
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={activeLabel}
        aria-pressed={pressed}
        className={classes}
        disabled={disabled}
        title={activeLabel}
        onBlur={hideTooltip}
        onClick={onToggle}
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
