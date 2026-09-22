import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { useControlTooltip } from '../../hooks/useControlTooltip';
import {
  FloatingTooltip,
  type TooltipInputHint,
} from './FloatingTooltip';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary';

export type ButtonProps = {
  children?: ReactNode;
  icon?: ReactNode;
  inputHints?: readonly TooltipInputHint[];
  fullWidth?: boolean;
  variant?: ButtonVariant;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({
  children,
  className,
  fullWidth = false,
  icon,
  inputHints,
  onBlur,
  onClick,
  onContextMenu,
  onFocus,
  onPointerEnter,
  onPointerLeave,
  title,
  variant = 'secondary',
  ...buttonProps
}, ref) {
  const isIconOnly = icon && !children;
  const hasInputHints = Boolean(inputHints?.length);
  const {
    anchorRef: buttonRef,
    hideTooltip,
    isTooltipVisible,
    setAnchorRef: setButtonRef,
    showTooltip,
  } = useControlTooltip<HTMLButtonElement>({
    disabled: buttonProps.disabled,
    enabled: hasInputHints,
  }, ref);
  const classes = [
    'control-button',
    `is-${variant}`,
    fullWidth ? 'is-full-width' : '',
    isIconOnly ? 'is-icon-only' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <button
        ref={setButtonRef}
        {...buttonProps}
        type="button"
        className={classes}
        title={hasInputHints ? undefined : title}
        onBlur={(event) => {
          hideTooltip();
          onBlur?.(event);
        }}
        onClick={(event) => {
          hideTooltip();
          onClick?.(event);
        }}
        onContextMenu={(event) => {
          hideTooltip();
          onContextMenu?.(event);
        }}
        onFocus={(event) => {
          showTooltip();
          onFocus?.(event);
        }}
        onPointerEnter={(event) => {
          showTooltip();
          onPointerEnter?.(event);
        }}
        onPointerLeave={(event) => {
          hideTooltip();
          onPointerLeave?.(event);
        }}
      >
        {icon}
        {children}
      </button>
      <FloatingTooltip
        anchorRef={buttonRef}
        inputHints={inputHints}
        label={title}
        visible={hasInputHints && isTooltipVisible}
      />
    </>
  );
});
