import { Check } from 'lucide-react';
import {
  useId,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import {
  type IndexedSelectOption,
  type SelectOptionModel,
  type SelectValue,
} from './selectOptionModel';
import './SelectOptionList.css';

type SelectOptionFocusMode = 'roving' | 'virtual';

export function SelectOptionList<TValue extends SelectValue>({
  activeIndex,
  ariaLabel,
  focusMode = 'virtual',
  id,
  model,
  optionRefs,
  value,
  onActiveIndexChange,
  onOptionKeyDown,
  onSelect,
}: {
  activeIndex: number;
  ariaLabel?: string;
  focusMode?: SelectOptionFocusMode;
  id?: string;
  model: SelectOptionModel<TValue>;
  optionRefs: RefObject<Array<HTMLButtonElement | null>>;
  value: TValue;
  onActiveIndexChange: (index: number) => void;
  onOptionKeyDown?: (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => void;
  onSelect: (index: number) => void;
}) {
  const generatedId = useId();
  const listboxId = id ?? generatedId;

  return (
    <div
      aria-label={ariaLabel}
      className="select-option-list"
      id={listboxId}
      role="listbox"
    >
      {model.entries.map((entry) => {
        if (entry.kind === 'group') {
          const groupLabelId = `${listboxId}-group-${entry.index}`;

          return (
            <div
              key={`group-${entry.index}`}
              aria-labelledby={groupLabelId}
              className="select-option-list-group"
              role="group"
            >
              <div
                id={groupLabelId}
                className="select-option-list-group-label"
              >
                {entry.label}
              </div>
              {entry.options.map(renderOption)}
            </div>
          );
        }

        return renderOption(entry.option);
      })}
    </div>
  );

  function renderOption({
    index,
    option,
  }: IndexedSelectOption<TValue>) {
    const isSelected = option.value === value;
    const isActive = index === activeIndex;
    const OptionIcon = option.icon;

    return (
      <button
        key={String(option.value)}
        ref={(element) => {
          optionRefs.current[index] = element;
        }}
        id={`${listboxId}-${index}`}
        type="button"
        aria-selected={isSelected}
        className={[
          'select-option-list-option',
          isSelected ? 'is-selected' : '',
          focusMode === 'virtual' && isActive ? 'is-active' : '',
        ].filter(Boolean).join(' ')}
        disabled={option.disabled}
        role="option"
        tabIndex={focusMode === 'roving' && isActive ? 0 : -1}
        onClick={() => onSelect(index)}
        onFocus={() => {
          if (!option.disabled) {
            onActiveIndexChange(index);
          }
        }}
        onKeyDown={(event) => onOptionKeyDown?.(event, index)}
        onPointerEnter={() => {
          if (!option.disabled) {
            onActiveIndexChange(index);
          }
        }}
      >
        <span className="select-option-list-option-content">
          {OptionIcon && (
            <OptionIcon
              aria-hidden="true"
              className="select-option-list-option-icon"
              size={14}
              strokeWidth={2.2}
            />
          )}
          <span className="select-option-list-option-label">
            {option.label}
          </span>
        </span>
        {isSelected && (
          <Check
            aria-hidden="true"
            className="select-option-list-check"
            size={13}
            strokeWidth={2.4}
          />
        )}
      </button>
    );
  }
}
