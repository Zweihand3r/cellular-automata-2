import {
  ChevronDown,
  Search,
  type LucideIcon,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { useAnchoredPopover } from '../../../hooks/useAnchoredPopover';
import { SelectOptionList } from './SelectOptionList';
import {
  createSelectOptionModel,
  filterSelectItems,
  findSelectOption,
  getEnabledOptionIndex,
  getEnabledOptionIndexes,
  type SelectItem,
  type SelectValue,
} from './selectOptionModel';
import { useActiveOptionScroll } from './useActiveOptionScroll';
import './Select.css';

export type {
  SelectItem,
  SelectOption,
  SelectOptionGroup,
  SelectValue,
} from './selectOptionModel';

export type SelectProps<TValue extends SelectValue = SelectValue> = {
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  options: readonly SelectItem<TValue>[];
  /**
   * Adds a search field to the menu for long option lists, matching option
   * labels and keywords. The trigger does not open on typed letters: the app's
   * single-key shortcuts listen in the capture phase and would fire too.
   */
  searchLabel?: string;
  searchPlaceholder?: string;
  title?: string;
  triggerIcon?: LucideIcon;
  triggerLabel?: string;
  value: TValue;
  onChange: (value: TValue) => void;
};

// Use Picker when the option surface needs filters or other controls.
export function Select<TValue extends SelectValue>({
  ariaLabel,
  className,
  disabled = false,
  options,
  searchLabel,
  searchPlaceholder = 'Search',
  title,
  triggerIcon: TriggerIcon,
  triggerLabel,
  value,
  onChange,
}: SelectProps<TValue>) {
  const listboxId = useId();
  const searchable = searchLabel !== undefined;
  const [activeIndex, setActiveIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [isLabelOverflowing, setIsLabelOverflowing] = useState(false);
  const [menuTriggerWidth, setMenuTriggerWidth] = useState(0);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const optionScrollRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover<HTMLButtonElement, HTMLDivElement>({ gap: 4 });
  const visibleOptions = useMemo(
    () => (searchable ? filterSelectItems(options, query) : options),
    [options, query, searchable],
  );
  const menu = useMemo(
    () => createSelectOptionModel(visibleOptions),
    [visibleOptions],
  );
  const flatOptions = menu.options;
  const hasOptions = useMemo(
    () => createSelectOptionModel(options).options.length > 0,
    [options],
  );
  const selectedIndex = flatOptions.findIndex((option) => option.value === value);
  const selectedOption = findSelectOption(options, value);
  const SelectedIcon = selectedOption?.icon;
  const enabledIndexes = useMemo(
    () => getEnabledOptionIndexes(flatOptions),
    [flatOptions],
  );
  const classes = [
    'custom-select',
    TriggerIcon ? 'is-icon-only' : '',
    className ?? '',
    isOpen ? 'is-open' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const labelClasses = [
    'custom-select-value-label',
    isLabelOverflowing ? 'is-overflowing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  useLayoutEffect(() => {
    const labelElement = labelRef.current;

    if (!labelElement) {
      return undefined;
    }

    const updateOverflow = () => {
      setIsLabelOverflowing(
        labelElement.scrollWidth > labelElement.clientWidth,
      );
    };
    const resizeObserver = new ResizeObserver(updateOverflow);

    updateOverflow();
    resizeObserver.observe(labelElement);

    return () => resizeObserver.disconnect();
  }, [selectedOption?.label, triggerLabel, TriggerIcon]);

  // A new query highlights its first match.
  const updateQuery = useCallback((nextQuery: string) => {
    setQuery(nextQuery);
    const nextOptions = createSelectOptionModel(
      filterSelectItems(options, nextQuery),
    ).options;
    setActiveIndex(getEnabledOptionIndexes(nextOptions)[0] ?? 0);
  }, [options]);

  const openMenu = useCallback(() => {
    if (disabled || !hasOptions) {
      return;
    }

    if (searchable) {
      setQuery('');
      const allOptions = createSelectOptionModel(options).options;
      const allSelectedIndex = allOptions.findIndex(
        (option) => option.value === value,
      );
      setActiveIndex(getEnabledOptionIndex(
        allOptions,
        allSelectedIndex >= 0 ? allSelectedIndex : 0,
        1,
      ));
    } else {
      const preferredIndex = selectedIndex >= 0
        ? selectedIndex
        : enabledIndexes[0] ?? 0;
      setActiveIndex(getEnabledOptionIndex(flatOptions, preferredIndex, 1));
    }

    setMenuTriggerWidth(
      triggerRef.current?.getBoundingClientRect().width ?? 0,
    );
    openPopover();
  }, [
    disabled,
    enabledIndexes,
    flatOptions,
    hasOptions,
    openPopover,
    options,
    searchable,
    selectedIndex,
    triggerRef,
    value,
  ]);

  const closeMenu = useCallback(() => {
    closePopover();
  }, [closePopover]);

  useEffect(() => {
    if (isOpen && (disabled || !hasOptions)) {
      closePopover({ restoreFocus: false });
    }
  }, [closePopover, disabled, hasOptions, isOpen]);

  useActiveOptionScroll({
    activeIndex,
    isOpen,
    optionRefs,
    scrollRef: searchable ? optionScrollRef : popoverRef,
  });

  const selectOption = useCallback((optionIndex: number) => {
    const option = flatOptions[optionIndex];

    if (!option || option.disabled) {
      return;
    }

    onChange(option.value);
    closeMenu();
  }, [closeMenu, flatOptions, onChange]);

  const moveActiveOption = (direction: 1 | -1) => {
    setActiveIndex((currentIndex) => (
      getEnabledOptionIndex(
        flatOptions,
        currentIndex + direction,
        direction,
      )
    ));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();

      if (!isOpen) {
        openMenu();
        return;
      }

      moveActiveOption(1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();

      if (!isOpen) {
        openMenu();
        return;
      }

      moveActiveOption(-1);
      return;
    }

    if (event.key === 'Home' && isOpen) {
      event.preventDefault();
      setActiveIndex(enabledIndexes[0] ?? selectedIndex);
      return;
    }

    if (event.key === 'End' && isOpen) {
      event.preventDefault();
      setActiveIndex(enabledIndexes[enabledIndexes.length - 1] ?? selectedIndex);
      return;
    }

    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();

      if (!isOpen) {
        openMenu();
        return;
      }

      selectOption(activeIndex);
    }
  };

  // While searching, the field keeps focus and drives the list like the trigger.
  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveActiveOption(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      selectOption(activeIndex);
    }
  };

  const optionList = flatOptions.length > 0 ? (
    <SelectOptionList
      activeIndex={activeIndex}
      id={listboxId}
      model={menu}
      optionRefs={optionRefs}
      value={value}
      onActiveIndexChange={setActiveIndex}
      onSelect={selectOption}
    />
  ) : (
    <p className="custom-select-empty">No matches</p>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-activedescendant={isOpen && !searchable
          ? `${listboxId}-${activeIndex}`
          : undefined}
        aria-controls={isOpen ? listboxId : undefined}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className={classes}
        disabled={disabled}
        title={title}
        onClick={() => {
          if (isOpen) {
            closeMenu();
            return;
          }

          openMenu();
        }}
        onKeyDown={handleKeyDown}
      >
        {TriggerIcon ? (
          <TriggerIcon aria-hidden="true" size={14} strokeWidth={2.25} />
        ) : (
          <>
            <span className="custom-select-value">
              {SelectedIcon && (
                <SelectedIcon
                  aria-hidden="true"
                  className="custom-select-value-icon"
                  size={14}
                  strokeWidth={2.2}
                />
              )}
              <span ref={labelRef} className={labelClasses}>
                {triggerLabel ?? selectedOption?.label ?? ''}
              </span>
            </span>
            <ChevronDown className="custom-select-chevron" size={14} strokeWidth={2.25} />
          </>
        )}
      </button>

      {isOpen && createPortal(
        <div
          ref={popoverRef}
          className={['custom-select-menu', searchable ? 'has-search' : '']
            .filter(Boolean)
            .join(' ')}
          style={{
            '--select-menu-trigger-width': `${menuTriggerWidth}px`,
            left: position.left,
            top: position.top,
          } as CSSProperties}
        >
          {searchable ? (
            <>
              <label className="custom-select-search">
                <Search aria-hidden="true" size={13} strokeWidth={2.25} />
                <input
                  aria-activedescendant={flatOptions.length > 0
                    ? `${listboxId}-${activeIndex}`
                    : undefined}
                  aria-autocomplete="list"
                  aria-controls={flatOptions.length > 0 ? listboxId : undefined}
                  aria-expanded
                  aria-label={searchLabel}
                  autoComplete="off"
                  autoFocus
                  placeholder={searchPlaceholder}
                  role="combobox"
                  spellCheck={false}
                  type="text"
                  value={query}
                  onChange={(event) => updateQuery(event.currentTarget.value)}
                  onKeyDown={handleSearchKeyDown}
                />
              </label>
              <div ref={optionScrollRef} className="custom-select-menu-scroll">
                {optionList}
              </div>
            </>
          ) : optionList}
        </div>,
        document.body,
      )}
    </>
  );
}
