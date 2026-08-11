import { ChevronRight, Ellipsis } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useEffect, useId, useState } from 'react';
import type {
  NotificationOverflow,
  NotificationOverflowAction,
} from '../../state/useNotificationStore';
import { useAnchoredPopover } from '../../controls/hooks/useAnchoredPopover';
import { PopoverSurface } from '../../controls/components/ui/PopoverSurface';
import { Slider } from '../../controls/components/ui/Slider';
import './NotificationOverflowMenu.css';

type NotificationOverflowMenuProps = {
  overflow: NotificationOverflow;
  onAction: (action: NotificationOverflowAction) => void;
  onOpenChange: (isOpen: boolean) => void;
};

export function NotificationOverflowMenu({
  onAction,
  onOpenChange,
  overflow,
}: NotificationOverflowMenuProps) {
  const popoverId = useId();
  const [sliderValue, setSliderValue] = useState(
    overflow.slider?.value ?? 0,
  );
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

  const slider = overflow.slider;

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
          {slider && (
            <div className="notification-overflow-speed">
              <div className="notification-overflow-speed-heading">
                <span>{slider.label}</span>
                <output>{slider.output(sliderValue)}</output>
              </div>
              <Slider
                aria-label={slider.label}
                aria-valuetext={slider.ariaValueText?.(sliderValue)}
                max={slider.max}
                min={slider.min}
                step={slider.step ?? 1}
                value={sliderValue}
                onChange={(event) => {
                  const value = Number(event.currentTarget.value);
                  setSliderValue(value);
                  slider.onChange(value);
                }}
              />
            </div>
          )}

          {overflow.actions.length > 0 && (
            <div className="notification-overflow-actions">
              {overflow.actions.map((action, index) => (
                <button
                  key={`${action.label}-${index}`}
                  className={[
                    'notification-overflow-action',
                    action.variant === 'link' ? 'is-link' : '',
                  ].filter(Boolean).join(' ')}
                  type="button"
                  onClick={() => {
                    closePopover({ restoreFocus: false });
                    onAction(action);
                  }}
                >
                  {action.label}
                  {action.variant === 'link' && (
                    <ChevronRight aria-hidden="true" size={14} strokeWidth={2.2} />
                  )}
                </button>
              ))}
            </div>
          )}
        </PopoverSurface>,
        document.body,
      )}
    </>
  );
}
