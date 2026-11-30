import { Dices, Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  SEED_AGE_STAMP_OPTIONS,
  SEED_AGE_STAMP_RANGE_RANGE,
  SEED_AGE_STAMP_REPEATS_RANGE,
  type SeedAgeStampMode,
  type SeedAgeStampRamp,
} from '../../../../constants/seedOptions';
import {
  seedAgeStampUsesRampShape,
  seedAgeStampUsesSeedValue,
} from '../../../../simulation/seeding/seedAgeStamp';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { ControlRow } from '../../layout/ControlRow';
import { PopoverButton } from '../../ui/PopoverButton';
import { Select } from '../../ui/select/Select';
import { Slider } from '../../ui/Slider';
import { Switch } from '../../ui/Switch';
import { SeedValueControl } from './SeedValueControl';
import './SeedParameterControls.css';
import './SeedAgeStampControls.css';

export type SeedAgeStampControlsProps = {
  label: ReactNode;
  mode: SeedAgeStampMode;
  ramp: SeedAgeStampRamp;
  // Noise and Smooth noise ages come from the seed value, shared with
  // stochastic patterns.
  seedValue: string;
  // Compact: the mode select with the ramp in a popover, like Area and Warp.
  // Full: the select with the ramp controls below it.
  variant?: 'compact' | 'full';
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
  onModeChange: (mode: SeedAgeStampMode) => void;
  onRampChange: (ramp: SeedAgeStampRamp) => void;
  onSeedValueChange: (seedValue: string) => void;
  onSeedValueReroll: () => void;
};

export function SeedAgeStampControls({
  label,
  mode,
  onInteractionEnd,
  onInteractionStart,
  onModeChange,
  onRampChange,
  onSeedValueChange,
  onSeedValueReroll,
  ramp,
  seedValue,
  variant = 'full',
}: SeedAgeStampControlsProps) {
  const select = (
    <Select
      ariaLabel="Seed age stamp"
      className="seed-age-stamp-select"
      value={mode}
      options={SEED_AGE_STAMP_OPTIONS}
      onChange={(nextMode) => onModeChange(nextMode as SeedAgeStampMode)}
    />
  );
  const rampControls = (
    <SeedAgeStampRampControls
      mode={mode}
      ramp={ramp}
      seedValue={seedValue}
      onInteractionEnd={onInteractionEnd}
      onInteractionStart={onInteractionStart}
      onRampChange={onRampChange}
      onSeedValueChange={onSeedValueChange}
      onSeedValueReroll={onSeedValueReroll}
    />
  );

  if (variant === 'compact') {
    return (
      <ControlFieldRow className="compact-seed-age-stamp-control" label={label}>
        <div className="compact-seed-age-stamp-actions">
          {select}
          <PopoverButton
            label="Configure seed age stamp"
            className="seed-age-stamp-icon-button"
            disabled={mode === 'none'}
            icon={<Settings2 aria-hidden="true" size={14} strokeWidth={2.25} />}
            popoverLabel="Seed age stamp configuration"
            popoverClassName="seed-age-stamp-popover"
          >
            <div className="seed-age-stamp-popover-heading">Age stamp</div>
            {rampControls}
          </PopoverButton>
        </div>
      </ControlFieldRow>
    );
  }

  return (
    <div className="seed-age-stamp-controls">
      <ControlFieldRow label={label}>{select}</ControlFieldRow>
      {rampControls}
    </div>
  );
}

// Seeded stamps (Noise, Smooth noise) show the seed value; Noise has no
// direction, so it drops Reverse and Repeats. None leaves every control idle.
function SeedAgeStampRampControls({
  mode,
  onInteractionEnd,
  onInteractionStart,
  onRampChange,
  onSeedValueChange,
  onSeedValueReroll,
  ramp,
  seedValue,
}: {
  mode: SeedAgeStampMode;
  ramp: SeedAgeStampRamp;
  seedValue: string;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
  onRampChange: (ramp: SeedAgeStampRamp) => void;
  onSeedValueChange: (seedValue: string) => void;
  onSeedValueReroll: () => void;
}) {
  const shaped = seedAgeStampUsesRampShape(mode);
  const stamped = mode !== 'none';
  const update = (patch: Partial<SeedAgeStampRamp>) => {
    onInteractionStart?.();
    onRampChange({ ...ramp, ...patch });
  };

  return (
    <div className="seed-parameter-controls">
      {seedAgeStampUsesSeedValue(mode) && (
        <SeedValueControl
          actionIcon={<Dices size={18} strokeWidth={2.25} />}
          actionLabel="New age seed value"
          value={seedValue}
          onChange={onSeedValueChange}
          onReroll={onSeedValueReroll}
        />
      )}
      {mode !== 'random' && (
        <>
          <Switch
            checked={ramp.reverse}
            disabled={!shaped}
            label="Reverse"
            onChange={(reverse) => {
              update({ reverse });
              onInteractionEnd?.();
            }}
          />
          <RampSlider
            disabled={!shaped}
            label="Repeats"
            max={SEED_AGE_STAMP_REPEATS_RANGE[1]}
            min={SEED_AGE_STAMP_REPEATS_RANGE[0]}
            value={ramp.repeats}
            onChange={(repeats) => update({ repeats })}
            onInteractionEnd={onInteractionEnd}
            onInteractionStart={onInteractionStart}
          />
        </>
      )}
      <RampSlider
        disabled={!stamped}
        label="Range"
        max={SEED_AGE_STAMP_RANGE_RANGE[1]}
        min={SEED_AGE_STAMP_RANGE_RANGE[0]}
        unit="%"
        value={ramp.range}
        onChange={(range) => update({ range })}
        onInteractionEnd={onInteractionEnd}
        onInteractionStart={onInteractionStart}
      />
    </div>
  );
}

function RampSlider({
  disabled,
  label,
  max,
  min,
  onChange,
  onInteractionEnd,
  onInteractionStart,
  unit,
  value,
}: {
  disabled: boolean;
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
  unit?: string;
  value: number;
}) {
  return (
    <ControlRow
      className={disabled
        ? 'seed-parameter-row seed-age-stamp-row is-disabled'
        : 'seed-parameter-row seed-age-stamp-row'}
    >
      <span>{label}</span>
      <Slider
        aria-label={`Seed age stamp ${label.toLowerCase()}`}
        disabled={disabled}
        max={max}
        min={min}
        step={1}
        value={value}
        valueInput={{
          ariaLabel: `Seed age stamp ${label.toLowerCase()} value`,
          onBlur: onInteractionEnd,
          onChange,
          onInteractionEnd,
          onInteractionStart,
          suffix: unit,
        }}
        onBlur={onInteractionEnd}
        onKeyUp={onInteractionEnd}
        onPointerCancel={onInteractionEnd}
        onPointerDown={onInteractionStart}
        onPointerUp={onInteractionEnd}
      />
    </ControlRow>
  );
}
