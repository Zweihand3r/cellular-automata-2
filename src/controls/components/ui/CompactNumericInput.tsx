import { useEffect, useRef, useState } from 'react';
import type { FocusEvent, PointerEvent, ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clamp } from '../../../utilities/numberUtils';
import './CompactNumericInput.css';

const REPEAT_START_DELAY_MS = 420;
const REPEAT_INTERVAL_MS = 72;

export type CompactNumericInputProps = {
  'aria-label': string;
  autoFocus?: boolean;
  autoWidth?: boolean;
  className?: string;
  disabled?: boolean;
  max: number;
  min: number;
  prefix?: string;
  step?: number;
  suffix?: string;
  value: number;
  onBlur?: () => void;
  onChange: (value: number) => void;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
};

export function CompactNumericInput({
  'aria-label': ariaLabel,
  autoFocus = false,
  autoWidth = false,
  className,
  disabled = false,
  max,
  min,
  onBlur,
  onChange,
  onInteractionEnd,
  onInteractionStart,
  prefix,
  step = 1,
  suffix,
  value,
}: CompactNumericInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [onChange, value]);

  useEffect(() => {
    if (!autoFocus) {
      return;
    }

    inputRef.current?.focus();
    inputRef.current?.select();
  }, [autoFocus]);

  const commitValue = (nextValue: number) => {
    if (disabled || !Number.isFinite(nextValue)) {
      return false;
    }

    const normalizedValue = normalizeValue(nextValue, min, max, step);

    if (normalizedValue === valueRef.current) {
      return false;
    }

    valueRef.current = normalizedValue;
    onChangeRef.current(normalizedValue);
    return true;
  };

  const stepValue = (delta: number) => commitValue(valueRef.current + delta);
  const canStepDown = !disabled && value > min;
  const canStepUp = !disabled && value < max;

  const handleBlur = (event: FocusEvent<HTMLSpanElement>) => {
    const nextFocusedElement = event.relatedTarget as Node | null;

    if (nextFocusedElement && event.currentTarget.contains(nextFocusedElement)) {
      return;
    }

    onBlur?.();
  };

  return (
    <span
      className={[
        'compact-numeric-input',
        autoWidth ? 'is-auto-width' : '',
        prefix ? 'has-prefix' : '',
        suffix ? 'has-suffix' : '',
        disabled ? 'is-disabled' : '',
        className ?? '',
      ].filter(Boolean).join(' ')}
      onBlur={handleBlur}
    >
      <StepButton
        ariaLabel={`${ariaLabel} minus ${step}`}
        disabled={!canStepDown}
        onInteractionEnd={onInteractionEnd}
        onInteractionStart={onInteractionStart}
        onStep={() => stepValue(-step)}
      >
        <ChevronLeft size={13} strokeWidth={2.35} />
      </StepButton>
      {prefix && (
        <span className="compact-numeric-input-prefix" aria-hidden="true">
          {prefix}
        </span>
      )}
      <span className="compact-numeric-input-field">
        <input
          ref={inputRef}
          aria-label={ariaLabel}
          disabled={disabled}
          max={max}
          min={min}
          step={step}
          style={autoWidth ? {
            width: `${Math.max(String(value).length, String(min).length, String(max).length) + 0.5}ch`,
          } : undefined}
          type="number"
          value={value}
          onFocus={onInteractionStart}
          onChange={(event) => {
            if (event.currentTarget.value.trim() === '') {
              return;
            }

            commitValue(Number(event.currentTarget.value));
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur();
            }

            if (event.key === 'Escape') {
              event.currentTarget.blur();
            }
          }}
        />
      </span>
      {suffix && (
        <span className="compact-numeric-input-suffix" aria-hidden="true">
          {suffix}
        </span>
      )}
      <StepButton
        ariaLabel={`${ariaLabel} plus ${step}`}
        disabled={!canStepUp}
        onInteractionEnd={onInteractionEnd}
        onInteractionStart={onInteractionStart}
        onStep={() => stepValue(step)}
      >
        <ChevronRight size={13} strokeWidth={2.35} />
      </StepButton>
    </span>
  );
}

function normalizeValue(value: number, min: number, max: number, step: number) {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const steppedValue = Math.round(value / safeStep) * safeStep;
  const precision = getStepPrecision(safeStep);

  return Number(clamp(steppedValue, min, max).toFixed(precision));
}

function getStepPrecision(step: number) {
  const decimalPart = String(step).split('.')[1];

  return decimalPart?.length ?? 0;
}

type StepButtonProps = {
  ariaLabel: string;
  children: ReactNode;
  disabled: boolean;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
  onStep: () => boolean;
};

function StepButton({
  ariaLabel,
  children,
  disabled,
  onInteractionEnd,
  onInteractionStart,
  onStep,
}: StepButtonProps) {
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
    onInteractionStart?.();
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

    onInteractionStart?.();
    onStep();
    onInteractionEnd?.();
  };

  const handleBlur = () => {
    setIsHovered(false);
    clearRepeat();
    onInteractionEnd?.();
  };

  const handlePointerCancel = () => {
    setIsHovered(false);
    clearRepeat();
    onInteractionEnd?.();
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    clearRepeat();
  };

  return (
    <button
      aria-label={ariaLabel}
      className="compact-numeric-input-step-button"
      data-hovered={isHovered ? 'true' : undefined}
      disabled={disabled}
      type="button"
      onBlur={handleBlur}
      onClick={handleClick}
      onLostPointerCapture={() => {
        clearRepeat();
        onInteractionEnd?.();
      }}
      onPointerCancel={handlePointerCancel}
      onPointerDown={startRepeat}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      onPointerUp={() => {
        clearRepeat();
        onInteractionEnd?.();
      }}
    >
      {children}
    </button>
  );
}
