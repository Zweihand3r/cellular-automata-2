import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { useControlTooltip } from '../../hooks/useControlTooltip';
import { FloatingTooltip } from '../ui/FloatingTooltip';
import './ControlOverrideNote.css';

type ControlOverrideNoteProps = {
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'p'>, 'children'>;

type ControlOverrideNoteButtonProps = Omit<
  ComponentPropsWithoutRef<'button'>,
  'type'
> & {
  tooltip?: ReactNode;
};

export function ControlOverrideNote({
  children,
  className,
  ...noteProps
}: ControlOverrideNoteProps) {
  const classes = ['control-override-note', className]
    .filter(Boolean)
    .join(' ');

  return (
    <p className={classes} {...noteProps}>
      {children}
    </p>
  );
}

export function ControlOverrideNoteButton({
  children,
  className,
  disabled = false,
  onBlur,
  onClick,
  onContextMenu,
  onFocus,
  onPointerEnter,
  onPointerLeave,
  title,
  tooltip,
  ...buttonProps
}: ControlOverrideNoteButtonProps) {
  const hasTooltip = Boolean(tooltip);
  const {
    anchorRef: buttonRef,
    hideTooltip,
    isTooltipVisible,
    setAnchorRef: setButtonRef,
    showTooltip,
  } = useControlTooltip<HTMLButtonElement>({
    disabled,
    enabled: hasTooltip,
  });
  const classes = [
    'control-override-note-button',
    hasTooltip ? 'is-information' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <button
        ref={setButtonRef}
        {...buttonProps}
        className={classes}
        disabled={disabled}
        title={hasTooltip ? undefined : title}
        type="button"
        onBlur={(event) => {
          hideTooltip();
          onBlur?.(event);
        }}
        onClick={(event) => {
          if (hasTooltip) {
            showTooltip();
          } else {
            hideTooltip();
          }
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
        {children}
      </button>
      <FloatingTooltip
        anchorRef={buttonRef}
        label={tooltip}
        visible={hasTooltip && isTooltipVisible}
      />
    </>
  );
}
