import { useEffect, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { clamp } from '../../../utilities/numberUtils';
import './NumericInput.css';

const REPEAT_START_DELAY_MS = 420;
const REPEAT_INTERVAL_MS = 72;

export type NumericInputProps = {
  'aria-label': string;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
  max?: number;
  min?: number;
  smallStep?: number;
  largeStep?: number;
  value: number;
  onChange: (value: number) => void;
};

export function NumericInput({
  'aria-label': ariaLabel,
  className,
  disabled = false,
  readOnly = false,
  largeStep = 10,
  max = Number.POSITIVE_INFINITY,
  min = Number.NEGATIVE_INFINITY,
  smallStep = 1,
  value,
  onChange,
}: NumericInputProps) {
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [onChange, value]);

  const stepValue = (delta: number) => {
    const nextValue = clamp(valueRef.current + delta, min, max);

    if (nextValue === valueRef.current) {
      return false;
    }

    valueRef.current = nextValue;
    onChangeRef.current(nextValue);
    return true;
  };

  const canStepDown = !disabled && !readOnly && value > min;
  const canStepUp = !disabled && !readOnly && value < max;

  return (
    <span
      className={`numeric-input ${disabled ? 'is-disabled' : ''} ${readOnly ? 'is-read-only' : ''} ${className ?? ''}`}
    >
      <StepButton
        ariaLabel={`${ariaLabel} minus ${largeStep}`}
        disabled={!canStepDown}
        onStep={() => stepValue(-largeStep)}
      >
        <ChevronsLeft size={15} strokeWidth={2.35} />
      </StepButton>
      <StepButton
        ariaLabel={`${ariaLabel} minus ${smallStep}`}
        disabled={!canStepDown}
        onStep={() => stepValue(-smallStep)}
      >
        <ChevronLeft size={15} strokeWidth={2.35} />
      </StepButton>
      <input
        aria-label={ariaLabel}
        max={Number.isFinite(max) ? max : undefined}
        min={Number.isFinite(min) ? min : undefined}
        disabled={disabled}
        readOnly={readOnly}
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
      <StepButton
        ariaLabel={`${ariaLabel} plus ${smallStep}`}
        disabled={!canStepUp}
        onStep={() => stepValue(smallStep)}
      >
        <ChevronRight size={15} strokeWidth={2.35} />
      </StepButton>
      <StepButton
        ariaLabel={`${ariaLabel} plus ${largeStep}`}
        disabled={!canStepUp}
        onStep={() => stepValue(largeStep)}
      >
        <ChevronsRight size={15} strokeWidth={2.35} />
      </StepButton>
    </span>
  );
}

type StepButtonProps = {
  ariaLabel: string;
  children: ReactNode;
  disabled: boolean;
  onStep: () => boolean;
};

function StepButton({ ariaLabel, children, disabled, onStep }: StepButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const repeatDelayRef = useRef<number | undefined>(undefined);
  const repeatIntervalRef = useRef<number | undefined>(undefined);
  const suppressNextClickRef = useRef(false);

  const clearRepeat = () => {
    if (repeatDelayRef.current !== undefined) {
      window.clearTimeout(repeatDelayRef.current);
      repeatDelayRef.current = undefined;
    }

    if (repeatIntervalRef.current !== undefined) {
      window.clearInterval(repeatIntervalRef.current);
      repeatIntervalRef.current = undefined;
    }
  };

  useEffect(() => clearRepeat, []);

  const repeatStep = () => {
    if (!onStep()) {
      clearRepeat();
    }
  };

  const startRepeat = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    suppressNextClickRef.current = true;
    clearRepeat();
    repeatStep();
    repeatDelayRef.current = window.setTimeout(() => {
      repeatIntervalRef.current = window.setInterval(repeatStep, REPEAT_INTERVAL_MS);
    }, REPEAT_START_DELAY_MS);
  };

  const handleClick = () => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }

    onStep();
  };

  const handleBlur = () => {
    setIsHovered(false);
    clearRepeat();
  };

  const handlePointerCancel = () => {
    setIsHovered(false);
    clearRepeat();
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    clearRepeat();
  };

  return (
    <button
      aria-label={ariaLabel}
      className="numeric-input-step-button"
      data-hovered={isHovered ? 'true' : undefined}
      disabled={disabled}
      type="button"
      onBlur={handleBlur}
      onClick={handleClick}
      onLostPointerCapture={clearRepeat}
      onPointerCancel={handlePointerCancel}
      onPointerDown={startRepeat}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      onPointerUp={clearRepeat}
    >
      {children}
    </button>
  );
}
