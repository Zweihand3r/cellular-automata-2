import type { ReactNode } from 'react';
import type {
  SeedParameter,
  SeedParameterValue,
  SeedParameterValues,
} from '../../../../simulation/seeding/seedTypes';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { ControlRow } from '../../layout/ControlRow';
import { Select } from '../../ui/select/Select';
import { Slider } from '../../ui/Slider';
import './SeedParameterControls.css';

export type SeedParameterControlsProps = {
  controls: readonly SeedParameter[];
  parameters: SeedParameterValues;
  variant?: 'compact' | 'full';
  getLabel?: (control: SeedParameter) => ReactNode;
  onNumberInteractionEnd?: () => void;
  onNumberInteractionStart?: () => void;
  onParameterChange: (id: string, value: SeedParameterValue) => void;
};

export function SeedParameterControls({
  controls,
  getLabel = (control) => control.label,
  onNumberInteractionEnd,
  onNumberInteractionStart,
  onParameterChange,
  parameters,
  variant = 'full',
}: SeedParameterControlsProps) {
  return (
    <div className={`seed-parameter-controls is-${variant}`}>
      {controls.map((control) => {
        const value = parameters[control.id] ?? control.defaultValue;

        if (control.type === 'select') {
          return (
            <ControlFieldRow
              key={control.id}
              label={getLabel(control)}
            >
              <Select
                ariaLabel={control.label}
                value={String(value)}
                options={control.options.map((option) => ({
                  value: option.value,
                  label: option.label,
                }))}
                onChange={(nextValue) => (
                  onParameterChange(control.id, nextValue)
                )}
              />
            </ControlFieldRow>
          );
        }

        const updateValue = (nextValue: number) => {
          onNumberInteractionStart?.();
          onParameterChange(control.id, nextValue);
        };

        return (
          <ControlRow
            key={control.id}
            className="seed-parameter-row"
          >
            <span>{getLabel(control)}</span>
            <Slider
              aria-label={control.label}
              min={control.min}
              max={control.max}
              step={control.step ?? 1}
              value={Number(value)}
              valueInput={{
                ariaLabel: `${control.label} value`,
                onBlur: onNumberInteractionEnd,
                onChange: updateValue,
                onInteractionEnd: onNumberInteractionEnd,
                onInteractionStart: onNumberInteractionStart,
                suffix: control.unit,
              }}
              onBlur={onNumberInteractionEnd}
              onKeyUp={onNumberInteractionEnd}
              onPointerCancel={onNumberInteractionEnd}
              onPointerDown={onNumberInteractionStart}
              onPointerUp={onNumberInteractionEnd}
            />
          </ControlRow>
        );
      })}
    </div>
  );
}
