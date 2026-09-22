import { ArrowLeft } from 'lucide-react';
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { OverlayScrollbar } from '../layout/OverlayScrollbar';
import { ToolbarButton } from './ToolbarButton';
import { useActiveOptionScroll } from './select/useActiveOptionScroll';
import './ToolbarOptionPanel.css';

export type ToolbarOptionPanelItem<TValue> = {
  ariaLabel: string;
  content: ReactNode;
  disabled?: boolean;
  id: string;
  selected?: boolean;
  value: TValue;
};

export function ToolbarOptionPanel<TValue>({
  ariaLabel,
  autoFocus = false,
  emptyContent,
  headerActions,
  items,
  title,
  onBack,
  onSelect,
}: {
  ariaLabel: string;
  autoFocus?: boolean;
  emptyContent?: ReactNode;
  headerActions?: ReactNode;
  items: readonly ToolbarOptionPanelItem<TValue>[];
  title: ReactNode;
  onBack: (restoreFocus?: boolean) => void;
  onSelect: (
    item: ToolbarOptionPanelItem<TValue>,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(() => (
    findInitialActiveIndex(items)
  ));
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(null);
  const autoFocusAppliedRef = useRef(false);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const setOptionListElement = useCallback((element: HTMLDivElement | null) => {
    scrollRef.current = element;
    setScrollElement(element);
  }, []);
  const resolvedActiveIndex = activeIndex >= 0
    && activeIndex < items.length
    && !items[activeIndex]?.disabled
    ? activeIndex
    : findEnabledIndex(items, 0, 1);

  useActiveOptionScroll({
    activeIndex: resolvedActiveIndex,
    isOpen: true,
    optionRefs,
    scrollRef,
  });

  useLayoutEffect(() => {
    if (!autoFocus || autoFocusAppliedRef.current) {
      return;
    }

    const focusTarget = resolvedActiveIndex >= 0
      ? optionRefs.current[resolvedActiveIndex]
      : backButtonRef.current;

    if (focusTarget) {
      autoFocusAppliedRef.current = true;
      focusTarget.focus();
    }
  }, [autoFocus, resolvedActiveIndex]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== 'ArrowDown'
      && event.key !== 'ArrowUp'
      && event.key !== 'Home'
      && event.key !== 'End'
    ) {
      return;
    }

    event.preventDefault();
    const direction = event.key === 'ArrowUp' ? -1 : 1;
    const nextStartIndex = resolvedActiveIndex < 0
      ? direction === 1 ? 0 : items.length - 1
      : resolvedActiveIndex + direction;
    const nextIndex = event.key === 'Home'
      ? findEnabledIndex(items, 0, 1)
      : event.key === 'End'
        ? findEnabledIndex(items, items.length - 1, -1)
        : findEnabledIndex(items, nextStartIndex, direction, true);

    if (nextIndex < 0) {
      return;
    }

    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="toolbar-option-panel">
      <div className="toolbar-option-panel-header">
        <ToolbarButton
          ref={backButtonRef}
          label="Back"
          onClick={(event) => onBack(event.detail === 0)}
        >
          <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
        </ToolbarButton>
        <span className="toolbar-option-panel-title">{title}</span>
        {headerActions && (
          <div className="toolbar-option-panel-header-actions">
            {headerActions}
          </div>
        )}
      </div>

      <div className="toolbar-option-panel-list-shell overlay-scrollbar-host">
        <div
          ref={setOptionListElement}
          aria-label={ariaLabel}
          className="toolbar-option-panel-list"
          role={items.length === 0 && emptyContent ? 'status' : 'listbox'}
          onKeyDown={handleKeyDown}
        >
          {items.length === 0 && emptyContent ? (
            <div className="toolbar-option-panel-empty">{emptyContent}</div>
          ) : (
            items.map((item, index) => (
              <button
                key={item.id}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                aria-label={item.ariaLabel}
                aria-selected={item.selected ?? false}
                className="toolbar-option-panel-option"
                disabled={item.disabled}
                role="option"
                tabIndex={index === resolvedActiveIndex ? 0 : -1}
                onClick={(event) => onSelect(item, event)}
                onFocus={() => setActiveIndex(index)}
              >
                {item.content}
              </button>
            ))
          )}
        </div>
        <OverlayScrollbar scrollElement={scrollElement} />
      </div>
    </div>
  );
}

function findEnabledIndex<TValue>(
  items: readonly ToolbarOptionPanelItem<TValue>[],
  startIndex: number,
  direction: 1 | -1,
  wrap = false,
) {
  if (items.length === 0) {
    return -1;
  }

  for (let offset = 0; offset < items.length; offset += 1) {
    const rawIndex = startIndex + offset * direction;

    if (!wrap && (rawIndex < 0 || rawIndex >= items.length)) {
      break;
    }

    const index = (rawIndex + items.length) % items.length;
    if (!items[index]?.disabled) {
      return index;
    }
  }

  return -1;
}

function findInitialActiveIndex<TValue>(
  items: readonly ToolbarOptionPanelItem<TValue>[],
) {
  const selectedIndex = items.findIndex((item) => (
    item.selected && !item.disabled
  ));

  return selectedIndex >= 0
    ? selectedIndex
    : findEnabledIndex(items, 0, 1);
}
