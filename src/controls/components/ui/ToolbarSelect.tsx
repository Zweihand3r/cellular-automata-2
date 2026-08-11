import type { CSSProperties } from 'react';
import {
  Select,
  type SelectItem,
  type SelectOption,
  type SelectProps,
  type SelectValue,
} from './Select';
import './ToolbarSelect.css';

export type ToolbarSelectProps<TValue extends SelectValue = SelectValue> =
  SelectProps<TValue> & {
    maxWidth?: number | string;
  };

export function ToolbarSelect<TValue extends SelectValue = SelectValue>({
  ariaLabel,
  className,
  maxWidth = 76,
  options,
  title,
  triggerLabel,
  value,
  ...props
}: ToolbarSelectProps<TValue>) {
  const classes = ['toolbar-select', className].filter(Boolean).join(' ');
  const selectedOption = findSelectOption(options, value);
  const selectedLabel = triggerLabel ?? selectedOption?.label ?? String(value);
  const style = {
    '--toolbar-select-max-width': typeof maxWidth === 'number'
      ? `${maxWidth}px`
      : maxWidth,
  } as CSSProperties;

  return (
    <span className="toolbar-select-shell" style={style}>
      <Select
        {...props}
        ariaLabel={ariaLabel
          ? `${ariaLabel}: ${selectedLabel}`
          : selectedLabel}
        className={classes}
        options={options}
        title={title ?? selectedLabel}
        triggerLabel={triggerLabel}
        value={value}
      />
    </span>
  );
}

function findSelectOption<TValue extends SelectValue>(
  items: readonly SelectItem<TValue>[],
  value: TValue,
): SelectOption<TValue> | undefined {
  for (const item of items) {
    if (item.kind === 'group') {
      const option = item.options.find((candidate) => candidate.value === value);

      if (option) {
        return option;
      }
    } else if (item.value === value) {
      return item;
    }
  }

  return undefined;
}
