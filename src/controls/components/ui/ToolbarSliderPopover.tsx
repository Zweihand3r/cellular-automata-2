import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Slider } from './Slider';
import { ToolbarPopoverButton } from './ToolbarPopoverButton';
import './ToolbarSliderPopover.css';

const COMMIT_KEYS = new Set([
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'End',
  'Home',
  'PageDown',
  'PageUp',
]);

export type ToolbarSliderPopoverProps = {
  ariaValueText?: string;
  disabled?: boolean;
  icon: LucideIcon;
  label: string;
  max: number;
  min: number;
  output: ReactNode;
  popoverLabel: string;
  step?: number;
  value: number;
  onCancel?: () => void;
  onChange: (value: number) => void;
  onCommit?: (value: number) => void;
};

export function ToolbarSliderPopover({
  ariaValueText,
  disabled = false,
  icon,
  label,
  max,
  min,
  onCancel,
  onChange,
  onCommit,
  output,
  popoverLabel,
  step = 1,
  value,
}: ToolbarSliderPopoverProps) {
  const commitValue = (nextValue: number) => onCommit?.(nextValue);
  const handleKeyUp = (event: KeyboardEvent<HTMLInputElement>) => {
    if (COMMIT_KEYS.has(event.key)) {
      commitValue(Number(event.currentTarget.value));
    }
  };
  const handlePointerUp = (event: PointerEvent<HTMLInputElement>) => {
    commitValue(Number(event.currentTarget.value));
  };

  return (
    <ToolbarPopoverButton
      disabled={disabled}
      icon={icon}
      label={label}
      popoverClassName="toolbar-slider-popover"
      popoverLabel={popoverLabel}
    >
      <div className="toolbar-slider-popover-heading">
        <span>{popoverLabel}</span>
        <output>{output}</output>
      </div>
      <Slider
        aria-label={popoverLabel}
        aria-valuetext={ariaValueText}
        disabled={disabled}
        max={max}
        min={min}
        step={step}
        value={value}
        onBlur={(event) => commitValue(Number(event.currentTarget.value))}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        onKeyUp={handleKeyUp}
        onPointerCancel={onCancel}
        onPointerUp={handlePointerUp}
      />
    </ToolbarPopoverButton>
  );
}
