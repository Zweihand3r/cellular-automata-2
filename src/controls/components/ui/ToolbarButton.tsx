import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { FloatingTooltip, type TooltipAction } from './FloatingTooltip';
import './ToolbarButton.css';

export type ToolbarButtonProps = {
  children: ReactNode;
  label: string;
  onClick: () => void;
  onContextMenu?: () => void;
  ariaControls?: string;
  ariaExpanded?: boolean;
  ariaPressed?: boolean;
  className?: string;
  disabled?: boolean;
  size?: number | string;
  title?: string;
  tooltipActions?: TooltipAction[];
};

export function ToolbarButton({
  ariaControls,
  ariaExpanded,
  ariaPressed,
  children,
  className,
  disabled = false,
  label,
  onClick,
  onContextMenu,
  size,
  title = label,
  tooltipActions,
}: ToolbarButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const style = size === undefined
    ? undefined
    : ({
      '--toolbar-button-size': typeof size === 'number' ? `${size}px` : size,
    } as CSSProperties);
  const handleContextMenu = (event: MouseEvent<HTMLButtonElement>) => {
    if (!onContextMenu) {
      return;
    }

    event.preventDefault();
    onContextMenu();
  };

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltip = () => setIsTooltipVisible(true);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={className ? `toolbar-button ${className}` : 'toolbar-button'}
        aria-controls={ariaControls}
        aria-expanded={ariaExpanded}
        aria-label={label}
        aria-pressed={ariaPressed}
        disabled={disabled}
        style={style}
        title={tooltipActions?.length ? undefined : title}
        onBlur={hideTooltip}
        onClick={onClick}
        onContextMenu={handleContextMenu}
        onFocus={showTooltip}
        onPointerEnter={showTooltip}
        onPointerLeave={hideTooltip}
      >
        {children}
      </button>
      <FloatingTooltip
        anchorRef={buttonRef}
        label={title}
        tooltipActions={tooltipActions}
        visible={isTooltipVisible}
      />
    </>
  );
}
