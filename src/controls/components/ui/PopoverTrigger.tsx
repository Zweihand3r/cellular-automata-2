import { createPortal } from 'react-dom';
import {
  useEffect,
  useId,
  type AriaAttributes,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  useAnchoredPopover,
  type AnchoredPopoverCloseOptions,
} from '../../hooks/useAnchoredPopover';
import { PopoverSurface } from './PopoverSurface';

export type PopoverTriggerContentRenderProps = {
  closePopover: (options?: AnchoredPopoverCloseOptions) => void;
};

export type PopoverTriggerRenderProps = {
  ariaControls?: string;
  ariaExpanded: boolean;
  ariaHasPopup: AriaAttributes['aria-haspopup'];
  disabled: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClick: MouseEventHandler<HTMLElement>;
  onContextMenu?: MouseEventHandler<HTMLElement>;
};

export type PopoverTriggerProps = {
  children: ReactNode | ((props: PopoverTriggerContentRenderProps) => ReactNode);
  popoverLabel: string;
  renderTrigger: (props: PopoverTriggerRenderProps) => ReactNode;
  disabled?: boolean;
  popoverClassName?: string;
  popoverRole?: 'dialog' | 'menu';
  popoverTrigger?: 'click' | 'context-menu';
  onPrimaryAction?: MouseEventHandler<HTMLElement>;
};

export function PopoverTrigger({
  children,
  disabled = false,
  onPrimaryAction,
  popoverClassName,
  popoverLabel,
  popoverRole = 'dialog',
  popoverTrigger = 'click',
  renderTrigger,
}: PopoverTriggerProps) {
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

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (popoverTrigger === 'context-menu') {
      if (isOpen) {
        closePopover({ restoreFocus: false });
      }

      onPrimaryAction?.(event);
      return;
    }

    if (isOpen) {
      closePopover();
      return;
    }

    openPopover({ focusPopover: event.detail === 0 });
  };

  const handleContextMenu = popoverTrigger === 'context-menu'
    ? (event: MouseEvent<HTMLElement>) => {
        event.preventDefault();

        if (isOpen) {
          closePopover({ restoreFocus: false });
          return;
        }

        openPopover({ focusPopover: event.detail === 0 });
      }
    : undefined;

  return (
    <>
      {renderTrigger({
        ariaControls: isOpen ? popoverId : undefined,
        ariaExpanded: isOpen,
        ariaHasPopup: popoverRole,
        disabled,
        triggerRef,
        onClick: handleClick,
        onContextMenu: handleContextMenu,
      })}

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          id={popoverId}
          aria-label={popoverLabel}
          className={popoverClassName}
          role={popoverRole}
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
