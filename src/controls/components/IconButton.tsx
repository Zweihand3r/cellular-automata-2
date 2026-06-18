import type { CSSProperties, ReactNode } from 'react';
import './IconButton.css';

export type IconButtonProps = {
  children: ReactNode;
  label: string;
  onClick: () => void;
  ariaPressed?: boolean;
  className?: string;
  disabled?: boolean;
  size?: number | string;
  title?: string;
};

export function IconButton({
  ariaPressed,
  children,
  className,
  disabled = false,
  label,
  onClick,
  size = 34,
  title = label,
}: IconButtonProps) {
  const buttonSize = typeof size === 'number' ? `${size}px` : size;
  const style = { '--icon-button-size': buttonSize } as CSSProperties;

  return (
    <button
      type="button"
      className={className ? `icon-button ${className}` : 'icon-button'}
      aria-label={label}
      aria-pressed={ariaPressed}
      data-tooltip={title}
      disabled={disabled}
      style={style}
      title={title}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
