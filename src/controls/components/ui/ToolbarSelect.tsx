import type { CSSProperties } from 'react';
import {
  Select,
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
  value,
  ...props
}: ToolbarSelectProps<TValue>) {
  const classes = ['toolbar-select', className].filter(Boolean).join(' ');
  const selectedOption = options.find((option) => option.value === value);
  const selectedLabel = selectedOption?.label ?? String(value);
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
        value={value}
      />
    </span>
  );
}
