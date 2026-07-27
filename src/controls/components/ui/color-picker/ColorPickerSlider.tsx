import type { CSSProperties } from 'react';
import { ControlRow } from '../../layout/ControlRow';
import { Slider } from '../Slider';
import './ColorPickerSlider.css';

export type ColorPickerSliderProps = {
  ariaLabel: string;
  className?: string;
  gradient: string;
  label?: string;
  max: number;
  min: number;
  suffix?: string;
  value: number;
  onChange: (value: number) => void;
};

export function ColorPickerSlider({
  ariaLabel,
  className,
  gradient,
  label,
  max,
  min,
  onChange,
  suffix,
  value,
}: ColorPickerSliderProps) {
  const style = {
    '--color-picker-slider-gradient': gradient,
  } as CSSProperties;
  const slider = (
    <Slider
      aria-label={`${ariaLabel} slider`}
      className={['color-picker-slider', className ?? ''].filter(Boolean).join(' ')}
      max={max}
      min={min}
      step={1}
      style={style}
      value={value}
      valueInput={label ? {
        ariaLabel,
        onChange,
        suffix,
      } : undefined}
      onChange={label ? undefined : (event) => onChange(Number(event.currentTarget.value))}
    />
  );

  if (!label) {
    return slider;
  }

  return (
    <ControlRow className="color-picker-channel-row">
      <span>{label}</span>
      {slider}
    </ControlRow>
  );
}
