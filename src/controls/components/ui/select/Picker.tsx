import { ChevronDown } from 'lucide-react';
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
import { useAnchoredPopover } from '../../../hooks/useAnchoredPopover';
import { Button } from '../Button';
import { PopoverSurface } from '../PopoverSurface';
import { SelectOptionList } from './SelectOptionList';
import {
  createSelectOptionModel,
  getEnabledOptionIndex,
  getEnabledOptionIndexes,
  type SelectItem,
  type SelectValue,
} from './selectOptionModel';
import { useActiveOptionScroll } from './useActiveOptionScroll';
import './Picker.css';

export type PickerProps<TValue extends SelectValue = SelectValue> = {
  ariaLabel: string;
  className?: string;
  controls?: ReactNode;
  disabled?: boolean;
  emptyMessage?: string;
  options: readonly SelectItem<TValue>[];
  showChevron?: boolean;
  showSelectedIcon?: boolean;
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
  disabled = false,
  emptyMessage = 'No options available.',
  options,
  showChevron = true,
  showSelectedIcon = false,
  title,
  triggerLabel,
  value,
  variant = 'control',
  onChange,
}: PickerProps<TValue>) {
  const [activeIndex, setActiveIndex] = useState(0);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const optionScrollRef = useRef<HTMLDivElement | null>(null);
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover<HTMLButtonElement, HTMLDivElement>({ gap: 4 });
  const optionModel = useMemo(
    () => createSelectOptionModel(options),
    [options],
  );
  const flatOptions = optionModel.options;
  const enabledIndexes = useMemo(
    () => getEnabledOptionIndexes(flatOptions),
    [flatOptions],
  );
  const selectedIndex = flatOptions.findIndex(
    (option) => option.value === value,
  );
  const SelectedIcon = showSelectedIcon && selectedIndex >= 0
    ? flatOptions[selectedIndex]?.icon
    : undefined;
  const preferredIndex = selectedIndex >= 0
    && !flatOptions[selectedIndex]?.disabled
    ? selectedIndex
    : enabledIndexes[0] ?? 0;
  const effectiveActiveIndex = flatOptions[activeIndex]
    && !flatOptions[activeIndex]?.disabled
    ? activeIndex
    : preferredIndex;
  const hasControls = controls !== undefined
    && controls !== null
    && controls !== false;
  const classes = [
    'picker-trigger',
    variant === 'summary' ? 'is-summary' : '',
    isOpen ? 'is-open' : '',
    className,
  ].filter(Boolean).join(' ');

  useEffect(() => {
    if (
      isOpen
      && (disabled || (flatOptions.length === 0 && !hasControls))
    ) {
      closePopover({ restoreFocus: false });
    }
  }, [closePopover, disabled, flatOptions.length, hasControls, isOpen]);

  useActiveOptionScroll({
    activeIndex: effectiveActiveIndex,
    isOpen,
    optionRefs,
    scrollRef: optionScrollRef,
  });

  const openPicker = (focusPopover: boolean) => {
    if (disabled || (flatOptions.length === 0 && !hasControls)) {
      return;
    }

    setActiveIndex(preferredIndex);
    openPopover({ focusPopover });
  };

  const selectOption = (optionIndex: number) => {
    const option = flatOptions[optionIndex];

    if (!option || option.disabled) {
      return;
    }

    onChange(option.value);
    closePopover();
  };

  const focusOption = (optionIndex: number) => {
    const nextIndex = getEnabledOptionIndex(flatOptions, optionIndex, 1);

    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  };

  const moveOptionFocus = (direction: 1 | -1) => {
    const nextIndex = getEnabledOptionIndex(
      flatOptions,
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
      : getEnabledOptionIndex(flatOptions, effectiveActiveIndex, -1));
  };

  const handlePopoverKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.currentTarget !== event.target || flatOptions.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusOption(effectiveActiveIndex);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusOption(getEnabledOptionIndex(flatOptions, effectiveActiveIndex, -1));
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
        disabled={disabled}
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
        {SelectedIcon && (
          <SelectedIcon
            aria-hidden="true"
            className="picker-trigger-icon"
            size={12}
            strokeWidth={2.2}
          />
        )}
        {showChevron && (
          <ChevronDown
            aria-hidden="true"
            className="picker-trigger-chevron"
            size={14}
            strokeWidth={2.25}
          />
        )}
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
          {hasControls && (
            <div className="picker-controls">{controls}</div>
          )}

          <div ref={optionScrollRef} className="picker-option-scroll">
            {flatOptions.length > 0 ? (
              <SelectOptionList
                activeIndex={effectiveActiveIndex}
                ariaLabel={`${ariaLabel} options`}
                focusMode="roving"
                model={optionModel}
                optionRefs={optionRefs}
                value={value}
                onActiveIndexChange={setActiveIndex}
                onOptionKeyDown={handleOptionKeyDown}
                onSelect={selectOption}
              />
            ) : (
              <p className="picker-empty">{emptyMessage}</p>
            )}
          </div>
        </PopoverSurface>,
        document.body,
      )}
    </>
  );
}
