import {
  ChevronDown,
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
  title?: string;
  triggerIcon?: LucideIcon;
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
  triggerIcon: TriggerIcon,
  triggerLabel,
  value,
  onChange,
}: SelectProps<TValue>) {
  const listboxId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLabelOverflowing, setIsLabelOverflowing] = useState(false);
  const [menuTriggerWidth, setMenuTriggerWidth] = useState(0);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const labelRef = useRef<HTMLSpanElement>(null);
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover<HTMLButtonElement, HTMLDivElement>({ gap: 4 });
  const menu = useMemo(() => createSelectOptionModel(options), [options]);
  const flatOptions = menu.options;
  const selectedIndex = flatOptions.findIndex((option) => option.value === value);
  const selectedOption = selectedIndex >= 0
    ? flatOptions[selectedIndex]
    : undefined;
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

  const openMenu = useCallback((nextActiveIndex?: number) => {
    if (disabled || flatOptions.length === 0) {
      return;
    }

    const preferredIndex = nextActiveIndex ?? (
      selectedIndex >= 0
        ? selectedIndex
        : enabledIndexes[0] ?? 0
    );

    setActiveIndex(getEnabledOptionIndex(flatOptions, preferredIndex, 1));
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

  useActiveOptionScroll({
    activeIndex,
    isOpen,
    optionRefs,
    scrollRef: popoverRef,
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
          className="custom-select-menu"
          style={{
            '--select-menu-trigger-width': `${menuTriggerWidth}px`,
            left: position.left,
            top: position.top,
          } as CSSProperties}
        >
          <SelectOptionList
            activeIndex={activeIndex}
            id={listboxId}
            model={menu}
            optionRefs={optionRefs}
            value={value}
            onActiveIndexChange={setActiveIndex}
            onSelect={selectOption}
          />
        </div>,
        document.body,
      )}
    </>
  );
}
