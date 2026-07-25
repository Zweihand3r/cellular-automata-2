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
  triggerLabel?: string;
  value: TValue;
  onChange: (value: TValue) => void;
};

type MenuPosition = {
  right: number;
  top: number;
  triggerWidth: number;
};

export function Select<TValue extends SelectValue>({
  ariaLabel,
  className,
  disabled = false,
  options,
  triggerLabel,
  value,
  onChange,
}: SelectProps<TValue>) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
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

  const updateMenuPosition = useCallback(() => {
    const button = buttonRef.current;

    if (!button) {
      return;
    }

    const rect = button.getBoundingClientRect();

    setMenuPosition({
      right: Math.max(8, window.innerWidth - rect.right),
      top: rect.bottom + 4,
      triggerWidth: rect.width,
    });
  }, []);

  const openMenu = useCallback((nextActiveIndex = selectedIndex) => {
    if (disabled || options.length === 0) {
      return;
    }

    setActiveIndex(getEnabledIndex(options, nextActiveIndex, 1));
    setIsOpen(true);
  }, [disabled, options, selectedIndex]);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const selectOption = useCallback((optionIndex: number) => {
    const option = options[optionIndex];

    if (!option || option.disabled) {
      return;
    }

    onChange(option.value);
    closeMenu();
    buttonRef.current?.focus();
  }, [closeMenu, onChange, options]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    updateMenuPosition();
  }, [isOpen, updateMenuPosition]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const isSelectTarget = (target: Node) => {
      if (buttonRef.current?.contains(target)) {
        return true;
      }

      if (target instanceof Element && target.closest(`[data-select-listbox="${listboxId}"]`)) {
        return true;
      }

      return false;
    };
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;

      if (target instanceof Node && !isSelectTarget(target)) {
        closeMenu();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Node) || isSelectTarget(target)) {
        return;
      }

      closeMenu();
    };
    const handleLayoutChange = () => updateMenuPosition();

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleLayoutChange);
    window.addEventListener('scroll', handleLayoutChange, true);

    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleLayoutChange);
      window.removeEventListener('scroll', handleLayoutChange, true);
    };
  }, [closeMenu, isOpen, listboxId, updateMenuPosition]);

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
        ref={buttonRef}
        type="button"
        aria-activedescendant={isOpen ? `${listboxId}-${activeIndex}` : undefined}
        aria-controls={isOpen ? listboxId : undefined}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className={classes}
        disabled={disabled}
        onClick={() => {
          if (isOpen) {
            closeMenu();
            return;
          }

          openMenu(selectedIndex);
        }}
        onKeyDown={handleKeyDown}
      >
        <span className="custom-select-value">
          {triggerLabel ?? selectedOption?.label ?? ''}
        </span>
        <ChevronDown className="custom-select-chevron" size={14} strokeWidth={2.25} />
      </button>

      {isOpen && menuPosition && createPortal(
        <div
          data-select-listbox={listboxId}
          id={listboxId}
          className="custom-select-menu"
          role="listbox"
          style={{
            '--select-menu-right': `${menuPosition.right}px`,
            '--select-menu-top': `${menuPosition.top}px`,
            '--select-menu-trigger-width': `${menuPosition.triggerWidth}px`,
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
