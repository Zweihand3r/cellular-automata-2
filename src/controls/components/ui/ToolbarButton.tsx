import {
  forwardRef,
  useCallback,
  useRef,
  useState,
  type AriaAttributes,
  type CSSProperties,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
  type AriaRole,
} from 'react';
import {
  FloatingTooltip,
  type TooltipInputHint,
} from './FloatingTooltip';
import './ToolbarButton.css';

export type ToolbarButtonProps = {
  children: ReactNode;
  iconPosition?: 'start' | 'end';
  label: string;
  onClick: MouseEventHandler<HTMLButtonElement>;
  onContextMenu?: MouseEventHandler<HTMLButtonElement>;
  ariaControls?: string;
  ariaChecked?: boolean;
  ariaExpanded?: boolean;
  ariaHasPopup?: AriaAttributes['aria-haspopup'];
  ariaPressed?: boolean;
  className?: string;
  disabled?: boolean;
  inputHints?: readonly TooltipInputHint[];
  role?: AriaRole;
  size?: number | string;
  text?: ReactNode;
  tabIndex?: number;
  title?: string;
};

export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
function ToolbarButton({
  ariaChecked,
  ariaControls,
  ariaExpanded,
  ariaHasPopup,
  ariaPressed,
  children,
  className,
  disabled = false,
  iconPosition = 'start',
  inputHints,
  label,
  onClick,
  onContextMenu,
  role,
  size,
  tabIndex,
  text,
  title = label,
}: ToolbarButtonProps, forwardedRef) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const hasText = text !== undefined && text !== null;
  const classes = [
    'toolbar-button',
    hasText ? 'has-text' : '',
    hasText ? `icon-${iconPosition}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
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
    setIsTooltipVisible(false);
    onContextMenu(event);
  };

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltip = () => setIsTooltipVisible(true);
  const setButtonRef = useCallback((button: HTMLButtonElement | null) => {
    buttonRef.current = button;

    if (typeof forwardedRef === 'function') {
      forwardedRef(button);
    } else if (forwardedRef) {
      forwardedRef.current = button;
    }
  }, [forwardedRef]);

  return (
    <>
      <button
        ref={setButtonRef}
        type="button"
        className={classes}
        aria-checked={ariaChecked}
        aria-controls={ariaControls}
        aria-expanded={ariaExpanded}
        aria-haspopup={ariaHasPopup}
        aria-label={label}
        aria-pressed={ariaPressed}
        disabled={disabled}
        role={role}
        style={style}
        tabIndex={tabIndex}
        title={inputHints?.length ? undefined : title}
        onBlur={hideTooltip}
        onClick={(event) => {
          hideTooltip();
          onClick(event);
        }}
        onContextMenu={handleContextMenu}
        onFocus={showTooltip}
        onPointerEnter={showTooltip}
        onPointerLeave={hideTooltip}
      >
        {iconPosition === 'start' && children}
        {hasText && <span className="toolbar-button-text">{text}</span>}
        {iconPosition === 'end' && children}
      </button>
      <FloatingTooltip
        anchorRef={buttonRef}
        inputHints={inputHints}
        label={title}
        visible={isTooltipVisible}
      />
    </>
  );
});
