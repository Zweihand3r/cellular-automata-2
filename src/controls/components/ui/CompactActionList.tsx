import type { ReactNode } from 'react';
import './CompactActionList.css';

export type CompactActionListItem = {
  detail: ReactNode;
  id: string;
  label: ReactNode;
  onSelect: () => void;
  selected?: boolean;
};

export function CompactActionList({
  ariaLabel,
  items,
}: {
  ariaLabel: string;
  items: readonly CompactActionListItem[];
}) {
  return (
    <div
      aria-label={ariaLabel}
      className="compact-action-list"
      role="group"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.selected}
          className={`compact-action-list-item${item.selected ? ' is-selected' : ''}`}
          onClick={item.onSelect}
        >
          <span>{item.label}</span>
          <span>{item.detail}</span>
        </button>
      ))}
    </div>
  );
}
