import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { Button, type ButtonVariant } from './Button';
import './Toggle.css';

export type ToggleProps = {
  children?: ReactNode;
  icon?: ReactNode;
  pressed: boolean;
  pressedIcon?: ReactNode;
  variant?: ButtonVariant;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed' | 'onClick' | 'type'> & {
  onToggle: () => void;
};

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle({
  children,
  className,
  icon,
  onToggle,
  pressed,
  pressedIcon,
  variant = 'secondary',
  ...buttonProps
}, ref) {
  const classes = [
    'control-toggle',
    pressed ? 'is-pressed' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Button
      ref={ref}
      {...buttonProps}
      aria-pressed={pressed}
      className={classes}
      icon={pressed && pressedIcon ? pressedIcon : icon}
      variant={variant}
      onClick={onToggle}
    >
      {children}
    </Button>
  );
});
