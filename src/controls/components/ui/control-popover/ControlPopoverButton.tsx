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
        item.description !== undefined ? 'has-description' : '',
        item.icon !== undefined ? 'has-icon' : '',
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
      {item.icon !== undefined && (
        <span aria-hidden="true" className="control-popover-button-icon">
          {item.icon}
        </span>
      )}
      <span className="control-popover-button-copy">
        <span className="control-popover-button-label">{item.label}</span>
        {item.description !== undefined && (
          <span className="control-popover-button-description">
            {item.description}
          </span>
        )}
      </span>
      {isNavigation && (
        <ChevronRight aria-hidden="true" size={14} strokeWidth={2.2} />
      )}
    </button>
  );
}
