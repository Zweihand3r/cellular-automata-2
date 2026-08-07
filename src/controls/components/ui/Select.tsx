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
  label: string;
  value: TValue;
  disabled?: boolean;
};

export type SelectProps<TValue extends SelectValue = SelectValue> = {
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  options: readonly SelectOption<TValue>[];
  title?: string;
  triggerLabel?: string;
  value: TValue;
  onChange: (value: TValue) => void;
};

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
  const valueRef = useRef<HTMLSpanElement>(null);
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover<HTMLButtonElement, HTMLDivElement>({ gap: 4 });
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selectedOption = options[selectedIndex] ?? options[0];
  const enabledIndexes = useMemo(
    () =>
      options
        .map((option, index) => (option.disabled ? -1 : index))
        .filter((index) => index >= 0),
    [options],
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

  const openMenu = useCallback((nextActiveIndex = selectedIndex) => {
    if (disabled || options.length === 0) {
      return;
    }

    setActiveIndex(getEnabledIndex(options, nextActiveIndex, 1));
    setMenuTriggerWidth(
      triggerRef.current?.getBoundingClientRect().width ?? 0,
    );
    openPopover();
  }, [disabled, openPopover, options, selectedIndex, triggerRef]);

  const closeMenu = useCallback(() => {
    closePopover();
  }, [closePopover]);

  useEffect(() => {
    if (isOpen && (disabled || options.length === 0)) {
      closePopover({ restoreFocus: false });
    }
  }, [closePopover, disabled, isOpen, options.length]);

  const selectOption = useCallback((optionIndex: number) => {
    const option = options[optionIndex];

    if (!option || option.disabled) {
      return;
    }

    onChange(option.value);
    closeMenu();
  }, [closeMenu, onChange, options]);

  const moveActiveOption = (direction: 1 | -1) => {
    setActiveIndex((currentIndex) => getEnabledIndex(options, currentIndex + direction, direction));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();

      if (!isOpen) {
        openMenu(selectedIndex);
        return;
      }

      moveActiveOption(1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();

      if (!isOpen) {
        openMenu(selectedIndex);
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
        openMenu(selectedIndex);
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

          openMenu(selectedIndex);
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
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;

            return (
              <button
                key={String(option.value)}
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
          })}
        </div>,
        document.body,
      )}
    </>
  );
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

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}
