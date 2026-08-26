import {
  forwardRef,
  useCallback,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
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
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const isIconOnly = icon && !children;
  const hasInputHints = Boolean(inputHints?.length);
  const classes = [
    'control-button',
    `is-${variant}`,
    fullWidth ? 'is-full-width' : '',
    isIconOnly ? 'is-icon-only' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltip = () => {
    if (hasInputHints) {
      setIsTooltipVisible(true);
    }
  };
  const setButtonRef = useCallback((button: HTMLButtonElement | null) => {
    buttonRef.current = button;

    if (typeof ref === 'function') {
      ref(button);
    } else if (ref) {
      ref.current = button;
    }
  }, [ref]);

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
