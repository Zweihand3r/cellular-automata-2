import { createPortal } from 'react-dom';
import {
  useEffect,
  useId,
  type MouseEvent,
  type ReactNode,
} from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  useAnchoredPopover,
  type AnchoredPopoverCloseOptions,
} from '../../hooks/useAnchoredPopover';
import { PopoverSurface } from './PopoverSurface';
import { ToolbarButton } from './ToolbarButton';
import type { TooltipInputHint } from './FloatingTooltip';

export type ToolbarPopoverButtonRenderProps = {
  closePopover: (options?: AnchoredPopoverCloseOptions) => void;
};

type ToolbarPopoverButtonBaseProps = {
  children: ReactNode | ((props: ToolbarPopoverButtonRenderProps) => ReactNode);
  className?: string;
  disabled?: boolean;
  label: string;
  inputHints?: readonly TooltipInputHint[];
  popoverClassName?: string;
  popoverLabel?: string;
  size?: number | string;
};

type ToolbarPopoverButtonTrigger =
  | { icon: LucideIcon; triggerContent?: never }
  | { icon?: never; triggerContent: ReactNode };

type ClickPopoverInteraction = {
  popoverTrigger?: 'click';
  onPrimaryAction?: never;
};

type ContextMenuPopoverInteraction = {
  popoverTrigger: 'context-menu';
  onPrimaryAction: () => void;
};

export type ToolbarPopoverButtonProps = ToolbarPopoverButtonBaseProps
  & ToolbarPopoverButtonTrigger
  & (ClickPopoverInteraction | ContextMenuPopoverInteraction);

export function ToolbarPopoverButton({
  children,
  className,
  disabled = false,
  icon: Icon,
  inputHints,
  label,
  onPrimaryAction,
  popoverClassName,
  popoverLabel = label,
  popoverTrigger = 'click',
  size,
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

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (popoverTrigger === 'context-menu') {
      if (isOpen) {
        closePopover({ restoreFocus: false });
      }

      onPrimaryAction?.();
      return;
    }

    if (isOpen) {
      closePopover();
      return;
    }

    openPopover({ focusPopover: event.detail === 0 });
  };

  const handleContextMenu = popoverTrigger === 'context-menu'
    ? (event: MouseEvent<HTMLButtonElement>) => {
        if (isOpen) {
          closePopover({ restoreFocus: false });
          return;
        }

        openPopover({ focusPopover: event.detail === 0 });
      }
    : undefined;

  return (
    <>
      <ToolbarButton
        ref={triggerRef}
        ariaControls={isOpen ? popoverId : undefined}
        ariaExpanded={isOpen}
        ariaHasPopup="dialog"
        className={className}
        disabled={disabled}
        inputHints={inputHints}
        label={label}
        size={size}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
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
