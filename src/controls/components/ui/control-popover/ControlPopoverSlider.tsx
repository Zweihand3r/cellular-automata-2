import {
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { ControlPopoverSliderItem } from './controlPopoverTypes';
import { Slider } from '../Slider';
import './ControlPopoverSlider.css';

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

export type ControlPopoverSliderProps = {
  item: ControlPopoverSliderItem;
};

export function ControlPopoverSlider({
  item,
}: ControlPopoverSliderProps) {
  const isStateBacked = typeof item.readValue === 'function';
  const [stateBackedValue, setStateBackedValue] = useState(() => (
    isStateBacked ? item.readValue() : item.value
  ));
  const value = isStateBacked ? stateBackedValue : item.value;
  const commitValue = (nextValue: number) => item.onCommit?.(nextValue);
  const handleKeyUp = (event: KeyboardEvent<HTMLInputElement>) => {
    if (COMMIT_KEYS.has(event.key)) {
      commitValue(Number(event.currentTarget.value));
      item.onInteractionEnd?.();
    }
  };
  const handlePointerUp = (event: PointerEvent<HTMLInputElement>) => {
    commitValue(Number(event.currentTarget.value));
    item.onInteractionEnd?.();
  };

  return (
    <div className="control-popover-slider">
      <div className="control-popover-slider-heading">
        <span>{item.label}</span>
        <output>{item.output(value)}</output>
      </div>
      <Slider
        aria-label={item.label}
        aria-valuetext={item.ariaValueText?.(value)}
        disabled={item.disabled}
        max={item.max}
        min={item.min}
        step={item.step ?? 1}
        value={value}
        onBlur={(event) => {
          commitValue(Number(event.currentTarget.value));
          item.onInteractionEnd?.();
        }}
        onChange={(event) => {
          const nextValue = Number(event.currentTarget.value);

          item.onInteractionStart?.();

          if (isStateBacked) {
            setStateBackedValue(nextValue);
          }

          item.onChange(nextValue);
        }}
        onKeyUp={handleKeyUp}
        onPointerCancel={() => {
          item.onCancel?.();
          item.onInteractionEnd?.();

          if (isStateBacked) {
            setStateBackedValue(item.readValue());
          }
        }}
        onPointerDown={item.onInteractionStart}
        onPointerUp={handlePointerUp}
      />
    </div>
  );
}
