import { ChevronRight } from 'lucide-react';
import type { ControlPopoverButtonItem } from './controlPopoverTypes';
import './ControlPopoverButton.css';

export type ControlPopoverButtonProps = {
  item: ControlPopoverButtonItem;
  onRequestClose?: () => void;
  onSelected?: (item: ControlPopoverButtonItem) => void;
};

export function ControlPopoverButton({
  item,
  onRequestClose,
  onSelected,
}: ControlPopoverButtonProps) {
  const isNavigation = item.appearance === 'navigation';

  return (
    <button
      className={[
        'control-popover-button',
        isNavigation ? 'is-navigation' : '',
      ].filter(Boolean).join(' ')}
      disabled={item.disabled}
      type="button"
      onClick={() => {
        if (item.closeOnSelect !== false) {
          onRequestClose?.();
        }

        try {
          item.onSelect();
        } finally {
          onSelected?.(item);
        }
      }}
    >
      {item.label}
      {isNavigation && (
        <ChevronRight aria-hidden="true" size={14} strokeWidth={2.2} />
      )}
    </button>
  );
}
