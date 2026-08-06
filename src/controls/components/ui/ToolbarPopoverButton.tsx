import { createPortal } from 'react-dom';
import { useEffect, useId, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  useAnchoredPopover,
  type AnchoredPopoverCloseOptions,
} from '../../hooks/useAnchoredPopover';
import { PopoverSurface } from './PopoverSurface';
import { ToolbarButton } from './ToolbarButton';

export type ToolbarPopoverButtonRenderProps = {
  closePopover: (options?: AnchoredPopoverCloseOptions) => void;
};

type ToolbarPopoverButtonBaseProps = {
  children: ReactNode | ((props: ToolbarPopoverButtonRenderProps) => ReactNode);
  className?: string;
  disabled?: boolean;
  label: string;
  popoverClassName?: string;
  popoverLabel?: string;
};

type ToolbarPopoverButtonTrigger =
  | { icon: LucideIcon; triggerContent?: never }
  | { icon?: never; triggerContent: ReactNode };

export type ToolbarPopoverButtonProps = ToolbarPopoverButtonBaseProps
  & ToolbarPopoverButtonTrigger;

export function ToolbarPopoverButton({
  children,
  className,
  disabled = false,
  icon: Icon,
  label,
  popoverClassName,
  popoverLabel = label,
  triggerContent,
}: ToolbarPopoverButtonProps) {
  const popoverId = useId();
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover();

  useEffect(() => {
    if (disabled && isOpen) {
      closePopover({ restoreFocus: false });
    }
  }, [closePopover, disabled, isOpen]);

  return (
    <>
      <ToolbarButton
        ref={triggerRef}
        ariaControls={isOpen ? popoverId : undefined}
        ariaExpanded={isOpen}
        ariaHasPopup="dialog"
        className={className}
        disabled={disabled}
        label={label}
        onClick={(event) => {
          if (isOpen) {
            closePopover();
            return;
          }

          openPopover({ focusPopover: event.detail === 0 });
        }}
      >
        {triggerContent ?? (
          Icon && <Icon aria-hidden="true" size={14} strokeWidth={2.4} />
        )}
      </ToolbarButton>

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          id={popoverId}
          aria-label={popoverLabel}
          className={popoverClassName}
          role="dialog"
          style={position}
          tabIndex={-1}
        >
          {typeof children === 'function'
            ? children({ closePopover })
            : children}
        </PopoverSurface>,
        document.body,
      )}
    </>
  );
}
