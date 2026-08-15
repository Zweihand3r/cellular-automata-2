import {
  ChevronDown,
  Check,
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
import { useAnchoredPopover } from '../../hooks/useAnchoredPopover';
import './Select.css';

export type SelectValue = string | number;

export type SelectOption<TValue extends SelectValue = SelectValue> = {
  kind?: 'option';
  label: string;
  value: TValue;
  disabled?: boolean;
};

export type SelectOptionGroup<TValue extends SelectValue = SelectValue> = {
  kind: 'group';
  label: string;
  options: readonly SelectOption<TValue>[];
};

export type SelectItem<TValue extends SelectValue = SelectValue> =
  | SelectOption<TValue>
  | SelectOptionGroup<TValue>;

export type SelectProps<TValue extends SelectValue = SelectValue> = {
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  options: readonly SelectItem<TValue>[];
  title?: string;
  triggerLabel?: string;
  value: TValue;
  onChange: (value: TValue) => void;
};

// Use Picker when the option surface needs search, filters, or other controls.
export function Select<TValue extends SelectValue>({
  ariaLabel,
  className,
  disabled = false,
  options,
  title,
  triggerLabel,
  value,
  onChange,
}: SelectProps<TValue>) {
  const listboxId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isValueOverflowing, setIsValueOverflowing] = useState(false);
  const [menuTriggerWidth, setMenuTriggerWidth] = useState(0);
  const didPositionInitialOptionRef = useRef(false);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const valueRef = useRef<HTMLSpanElement>(null);
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover<HTMLButtonElement, HTMLDivElement>({ gap: 4 });
  const menu = useMemo(() => createSelectMenu(options), [options]);
  const flatOptions = menu.options;
  const selectedIndex = flatOptions.findIndex((option) => option.value === value);
  const selectedOption = selectedIndex >= 0
    ? flatOptions[selectedIndex]
    : undefined;
  const enabledIndexes = useMemo(
    () =>
      flatOptions
        .map((option, index) => (option.disabled ? -1 : index))
        .filter((index) => index >= 0),
    [flatOptions],
  );
  const classes = [
    'custom-select',
    className ?? '',
    isOpen ? 'is-open' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const valueClasses = [
    'custom-select-value',
    isValueOverflowing ? 'is-overflowing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  useLayoutEffect(() => {
    const valueElement = valueRef.current;

    if (!valueElement) {
      return undefined;
    }

    const updateOverflow = () => {
      setIsValueOverflowing(
        valueElement.scrollWidth > valueElement.clientWidth,
      );
    };
    const resizeObserver = new ResizeObserver(updateOverflow);

    updateOverflow();
    resizeObserver.observe(valueElement);

    return () => resizeObserver.disconnect();
  }, [selectedOption?.label, triggerLabel]);

  const openMenu = useCallback((nextActiveIndex?: number) => {
    if (disabled || flatOptions.length === 0) {
      return;
    }

    const preferredIndex = nextActiveIndex ?? (
      selectedIndex >= 0
        ? selectedIndex
        : enabledIndexes[0] ?? 0
    );

    setActiveIndex(getEnabledIndex(flatOptions, preferredIndex, 1));
    setMenuTriggerWidth(
      triggerRef.current?.getBoundingClientRect().width ?? 0,
    );
    openPopover();
  }, [
    disabled,
    enabledIndexes,
    flatOptions,
    openPopover,
    selectedIndex,
    triggerRef,
  ]);

  const closeMenu = useCallback(() => {
    closePopover();
  }, [closePopover]);

  useEffect(() => {
    if (isOpen && (disabled || flatOptions.length === 0)) {
      closePopover({ restoreFocus: false });
    }
  }, [closePopover, disabled, flatOptions.length, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      didPositionInitialOptionRef.current = false;
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const menuElement = popoverRef.current;
    const optionElement = optionRefs.current[activeIndex];

    if (!menuElement || !optionElement) {
      return;
    }

    scrollMenuToOption(
      menuElement,
      optionElement,
      didPositionInitialOptionRef.current ? 'nearest' : 'center',
    );
    didPositionInitialOptionRef.current = true;
  }, [activeIndex, isOpen, popoverRef]);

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
      getEnabledIndex(flatOptions, currentIndex + direction, direction)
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

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-activedescendant={isOpen ? `${listboxId}-${activeIndex}` : undefined}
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
        <span ref={valueRef} className={valueClasses}>
          {triggerLabel ?? selectedOption?.label ?? ''}
        </span>
        <ChevronDown className="custom-select-chevron" size={14} strokeWidth={2.25} />
      </button>

      {isOpen && createPortal(
        <div
          ref={popoverRef}
          data-select-listbox={listboxId}
          id={listboxId}
          className="custom-select-menu"
          role="listbox"
          style={{
            '--select-menu-trigger-width': `${menuTriggerWidth}px`,
            left: position.left,
            top: position.top,
          } as CSSProperties}
        >
          {menu.entries.map((entry) => {
            if (entry.kind === 'group') {
              const groupLabelId = `${listboxId}-group-${entry.index}`;

              return (
                <div
                  key={`group-${entry.index}`}
                  aria-labelledby={groupLabelId}
                  className="custom-select-option-group"
                  role="group"
                >
                  <div
                    id={groupLabelId}
                    className="custom-select-option-group-label"
                  >
                    {entry.label}
                  </div>
                  {entry.options.map(renderOption)}
                </div>
              );
            }

            return renderOption(entry.option);
          })}
        </div>,
        document.body,
      )}
    </>
  );

  function renderOption({
    index,
    option,
  }: IndexedSelectOption<TValue>) {
    const isSelected = option.value === value;
    const isActive = index === activeIndex;

    return (
      <button
        key={String(option.value)}
        ref={(element) => {
          optionRefs.current[index] = element;
        }}
        id={`${listboxId}-${index}`}
        type="button"
        className={[
          'custom-select-option',
          isSelected ? 'is-selected' : '',
          isActive ? 'is-active' : '',
        ].filter(Boolean).join(' ')}
        disabled={option.disabled}
        role="option"
        aria-selected={isSelected}
        tabIndex={-1}
        onClick={() => selectOption(index)}
        onPointerEnter={() => {
          if (!option.disabled) {
            setActiveIndex(index);
          }
        }}
      >
        <span>{option.label}</span>
        {isSelected && <Check size={13} strokeWidth={2.4} />}
      </button>
    );
  }
}

function getEnabledIndex<TValue extends SelectValue>(
  options: readonly SelectOption<TValue>[],
  preferredIndex: number,
  direction: 1 | -1,
) {
  if (options.length === 0) {
    return 0;
  }

  let nextIndex = wrapIndex(preferredIndex, options.length);

  for (let attempt = 0; attempt < options.length; attempt += 1) {
    if (!options[nextIndex]?.disabled) {
      return nextIndex;
    }

    nextIndex = wrapIndex(nextIndex + direction, options.length);
  }

  return 0;
}

type IndexedSelectOption<TValue extends SelectValue> = {
  index: number;
  option: SelectOption<TValue>;
};

type SelectMenuEntry<TValue extends SelectValue> =
  | {
      kind: 'group';
      index: number;
      label: string;
      options: IndexedSelectOption<TValue>[];
    }
  | {
      kind: 'option';
      option: IndexedSelectOption<TValue>;
    };

function createSelectMenu<TValue extends SelectValue>(
  items: readonly SelectItem<TValue>[],
) {
  const options: SelectOption<TValue>[] = [];
  const entries: SelectMenuEntry<TValue>[] = items.map((item, entryIndex) => {
    if (item.kind === 'group') {
      return {
        kind: 'group',
        index: entryIndex,
        label: item.label,
        options: item.options.map((option) => {
          const indexedOption = { index: options.length, option };
          options.push(option);
          return indexedOption;
        }),
      };
    }

    const indexedOption = { index: options.length, option: item };
    options.push(item);

    return {
      kind: 'option',
      option: indexedOption,
    };
  });

  return { entries, options };
}

function scrollMenuToOption(
  menu: HTMLDivElement,
  option: HTMLButtonElement,
  alignment: 'center' | 'nearest',
) {
  const optionTop = option.offsetTop;
  const optionBottom = optionTop + option.offsetHeight;

  if (alignment === 'center') {
    menu.scrollTop = optionTop - (menu.clientHeight - option.offsetHeight) / 2;
    return;
  }

  if (optionTop < menu.scrollTop) {
    menu.scrollTop = optionTop;
  } else if (optionBottom > menu.scrollTop + menu.clientHeight) {
    menu.scrollTop = optionBottom - menu.clientHeight;
  }
}

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}
