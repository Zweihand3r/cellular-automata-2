import type { LucideIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { FloatingTooltip } from './FloatingTooltip';
import './StatusIcon.css';

export type StatusIconProps = {
  icon: LucideIcon;
  label: string;
  className?: string;
};

export function StatusIcon({
  className,
  icon: Icon,
  label,
}: StatusIconProps) {
  const iconRef = useRef<HTMLSpanElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const classes = ['status-icon', className].filter(Boolean).join(' ');

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltip = () => setIsTooltipVisible(true);

  return (
    <>
      <span
        ref={iconRef}
        aria-label={label}
        className={classes}
        role="img"
        tabIndex={0}
        onBlur={hideTooltip}
        onFocus={showTooltip}
        onPointerEnter={showTooltip}
        onPointerLeave={hideTooltip}
      >
        <Icon aria-hidden="true" strokeWidth={2.4} />
      </span>
      <FloatingTooltip
        anchorRef={iconRef}
        label={label}
        visible={isTooltipVisible}
      />
    </>
  );
}
