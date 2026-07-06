import type { CSSProperties, MouseEvent, ReactNode } from 'react';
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
  size = 34,
  title = label,
}: ToolbarButtonProps) {
  const buttonSize = typeof size === 'number' ? `${size}px` : size;
  const style = { '--toolbar-button-size': buttonSize } as CSSProperties;
  const handleContextMenu = (event: MouseEvent<HTMLButtonElement>) => {
    if (!onContextMenu) {
      return;
    }

    event.preventDefault();
    onContextMenu();
  };

  return (
    <button
      type="button"
      className={className ? `toolbar-button ${className}` : 'toolbar-button'}
      aria-controls={ariaControls}
      aria-expanded={ariaExpanded}
      aria-label={label}
      aria-pressed={ariaPressed}
      data-tooltip={title}
      disabled={disabled}
      style={style}
      title={title}
      onClick={onClick}
      onContextMenu={handleContextMenu}
    >
      {children}
    </button>
  );
}
