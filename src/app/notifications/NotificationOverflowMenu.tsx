import { Ellipsis } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useEffect, useId } from 'react';
import type { NotificationOverflow } from '../../state/useNotificationStore';
import { useAnchoredPopover } from '../../controls/hooks/useAnchoredPopover';
import { ControlPopover } from '../../controls/components/ui/control-popover/ControlPopover';
import type { ControlPopoverButtonItem } from '../../controls/components/ui/control-popover/controlPopoverTypes';
import { PopoverSurface } from '../../controls/components/ui/PopoverSurface';
import './NotificationOverflowMenu.css';

type NotificationOverflowMenuProps = {
  overflow: NotificationOverflow;
  onButtonSelected: (item: ControlPopoverButtonItem) => void;
  onOpenChange: (isOpen: boolean) => void;
};

export function NotificationOverflowMenu({
  onButtonSelected,
  onOpenChange,
  overflow,
}: NotificationOverflowMenuProps) {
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
    onOpenChange(isOpen);

    return () => {
      if (isOpen) {
        onOpenChange(false);
      }
    };
  }, [isOpen, onOpenChange]);

  return (
    <>
      <button
        ref={triggerRef}
        aria-controls={isOpen ? popoverId : undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={overflow.label}
        className="notification-overflow-trigger"
        title={overflow.label}
        type="button"
        onClick={(event) => {
          if (isOpen) {
            closePopover();
            return;
          }

          openPopover({ focusPopover: event.detail === 0 });
        }}
      >
        <Ellipsis aria-hidden="true" size={15} strokeWidth={2.2} />
      </button>

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          id={popoverId}
          aria-label={overflow.label}
          className="notification-overflow-popover"
          role="dialog"
          style={position}
          tabIndex={-1}
        >
          <ControlPopover
            groups={overflow.groups}
            onButtonSelected={onButtonSelected}
            onRequestClose={() => closePopover({ restoreFocus: false })}
          />
        </PopoverSurface>,
        document.body,
      )}
    </>
  );
}
