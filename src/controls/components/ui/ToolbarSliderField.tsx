import type { ReactNode } from 'react';
import { Slider } from './Slider';
import './ToolbarSliderField.css';

export function ToolbarSliderField({
  ariaLabel,
  ariaValueText,
  label,
  max,
  min,
  output,
  outputTitle = ariaValueText,
  step,
  value,
  onChange,
}: {
  ariaLabel: string;
  ariaValueText: string;
  label: ReactNode;
  max: number;
  min: number;
  output: ReactNode;
  outputTitle?: string;
  step?: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="toolbar-slider-field">
      <span>{label}</span>
      <Slider
        aria-label={ariaLabel}
        aria-valuetext={ariaValueText}
        max={max}
        min={min}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
      <output title={outputTitle}>{output}</output>
    </label>
  );
}
