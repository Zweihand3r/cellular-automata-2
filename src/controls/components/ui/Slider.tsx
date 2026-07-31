import type { CSSProperties, ChangeEvent, InputHTMLAttributes } from 'react';
import { CompactNumericInput } from './CompactNumericInput';
import './Slider.css';

export type SliderProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  max: number | string;
  min: number | string;
  value: number | string;
  valueInput?: {
    ariaLabel: string;
    onBlur?: () => void;
    onChange: (value: number) => void;
    onInteractionEnd?: () => void;
    onInteractionStart?: () => void;
    suffix?: string;
  };
};

export function Slider({
  className,
  disabled = false,
  max,
  min,
  onChange,
  style,
  value,
  valueInput,
  ...props
}: SliderProps) {
  const numericMin = Number(min);
  const numericMax = Number(max);
  const numericValue = Number(value);
  const numericStep = Number(props.step ?? 1);
  const span = numericMax - numericMin;
  const fillPercent = Number.isFinite(span) && span > 0
    ? Math.min(100, Math.max(0, ((numericValue - numericMin) / span) * 100))
    : 0;
  const sliderStyle = {
    ...style,
    '--slider-fill-percent': `${fillPercent}%`,
  } as CSSProperties;
  const sliderClassName = [
    'control-slider',
    valueInput ? 'has-value-input' : '',
    className ?? '',
  ].filter(Boolean).join(' ');

  const handleRangeChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    valueInput?.onChange(Number(event.currentTarget.value));
  };

  return (
    <span
      className={sliderClassName}
      style={sliderStyle}
    >
      <span className="control-slider-range">
        <span className="control-slider-track" aria-hidden="true">
          <span className="control-slider-fill" />
        </span>
        <input
          {...props}
          className="control-slider-input"
          disabled={disabled}
          max={max}
          min={min}
          onChange={handleRangeChange}
          type="range"
          value={value}
        />
      </span>
      {valueInput && (
        <CompactNumericInput
          aria-label={valueInput.ariaLabel}
          className="control-slider-value-input"
          disabled={disabled}
          max={numericMax}
          min={numericMin}
          step={Number.isFinite(numericStep) ? numericStep : 1}
          suffix={valueInput.suffix}
          value={numericValue}
          onBlur={valueInput.onBlur}
          onChange={valueInput.onChange}
          onInteractionEnd={valueInput.onInteractionEnd}
          onInteractionStart={valueInput.onInteractionStart}
        />
      )}
    </span>
  );
}
