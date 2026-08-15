import { Check, ChevronDown } from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useAnchoredPopover } from '../../hooks/useAnchoredPopover';
import { Button } from './Button';
import { PopoverSurface } from './PopoverSurface';
import type { SelectOption, SelectValue } from './Select';
import './Picker.css';

export type PickerProps<TValue extends SelectValue = SelectValue> = {
  ariaLabel: string;
  className?: string;
  controls?: ReactNode;
  emptyMessage?: string;
  options: readonly SelectOption<TValue>[];
  title?: string;
  triggerLabel: string;
  value: TValue;
  variant?: 'control' | 'summary';
  onChange: (value: TValue) => void;
};

// Use Select when choosing from a compact option-only list.
export function Picker<TValue extends SelectValue = SelectValue>({
  ariaLabel,
  className,
  controls,
  emptyMessage = 'No options available.',
  options,
  title,
  triggerLabel,
  value,
  variant = 'control',
  onChange,
}: PickerProps<TValue>) {
  const [activeIndex, setActiveIndex] = useState(0);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover<HTMLButtonElement, HTMLDivElement>({ gap: 4 });
  const enabledIndexes = useMemo(
    () => options
      .map((option, index) => (option.disabled ? -1 : index))
      .filter((index) => index >= 0),
    [options],
  );
  const selectedIndex = options.findIndex((option) => option.value === value);
  const preferredIndex = selectedIndex >= 0
    && !options[selectedIndex]?.disabled
    ? selectedIndex
    : enabledIndexes[0] ?? 0;
  const effectiveActiveIndex = options[activeIndex]
    && !options[activeIndex]?.disabled
    ? activeIndex
    : preferredIndex;
  const classes = [
    'picker-trigger',
    variant === 'summary' ? 'is-summary' : '',
    isOpen ? 'is-open' : '',
    className,
  ].filter(Boolean).join(' ');

  useEffect(() => {
    if (isOpen && options.length === 0 && !controls) {
      closePopover({ restoreFocus: false });
    }
  }, [closePopover, controls, isOpen, options.length]);

  const openPicker = (focusPopover: boolean) => {
    if (options.length === 0 && !controls) {
      return;
    }

    setActiveIndex(preferredIndex);
    openPopover({ focusPopover });
  };

  const selectOption = (optionIndex: number) => {
    const option = options[optionIndex];

    if (!option || option.disabled) {
      return;
    }

    onChange(option.value);
    closePopover();
  };

  const focusOption = (optionIndex: number) => {
    const nextIndex = getEnabledIndex(options, optionIndex, 1);

    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  };

  const moveOptionFocus = (direction: 1 | -1) => {
    const nextIndex = getEnabledIndex(
      options,
      effectiveActiveIndex + direction,
      direction,
    );

    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }

    event.preventDefault();

    if (!isOpen) {
      openPicker(true);
      return;
    }

    focusOption(event.key === 'ArrowDown'
      ? effectiveActiveIndex
      : getEnabledIndex(options, effectiveActiveIndex, -1));
  };

  const handlePopoverKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.currentTarget !== event.target || options.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusOption(effectiveActiveIndex);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusOption(getEnabledIndex(options, effectiveActiveIndex, -1));
    }
  };

  const handleOptionKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveOptionFocus(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveOptionFocus(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusOption(enabledIndexes[0] ?? 0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusOption(enabledIndexes[enabledIndexes.length - 1] ?? 0);
    }
  };

  return (
    <>
      <Button
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        className={classes}
        title={title}
        onClick={(event) => {
          if (isOpen) {
            closePopover();
            return;
          }

          openPicker(event.detail === 0);
        }}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="picker-trigger-label">{triggerLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className="picker-trigger-chevron"
          size={14}
          strokeWidth={2.25}
        />
      </Button>

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          aria-label={ariaLabel}
          className="picker-popover"
          role="dialog"
          style={position as CSSProperties}
          tabIndex={-1}
          onKeyDown={handlePopoverKeyDown}
        >
          {controls}

          {options.length > 0 ? (
            <div
              aria-label={`${ariaLabel} options`}
              className="picker-options"
              role="listbox"
            >
              {options.map((option, index) => {
                const isSelected = option.value === value;

                return (
                  <button
                    key={String(option.value)}
                    ref={(element) => {
                      optionRefs.current[index] = element;
                    }}
                    type="button"
                    aria-selected={isSelected}
                    className="picker-option"
                    disabled={option.disabled}
                    role="option"
                    tabIndex={index === effectiveActiveIndex ? 0 : -1}
                    onClick={() => selectOption(index)}
                    onFocus={() => setActiveIndex(index)}
                    onKeyDown={handleOptionKeyDown}
                    onPointerEnter={() => {
                      if (!option.disabled) {
                        setActiveIndex(index);
                      }
                    }}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <Check aria-hidden="true" size={13} strokeWidth={2.4} />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="picker-empty">{emptyMessage}</p>
          )}
        </PopoverSurface>,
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

  let nextIndex = ((preferredIndex % options.length) + options.length)
    % options.length;

  for (let attempt = 0; attempt < options.length; attempt += 1) {
    if (!options[nextIndex]?.disabled) {
      return nextIndex;
    }

    nextIndex = (nextIndex + direction + options.length) % options.length;
  }

  return 0;
}
