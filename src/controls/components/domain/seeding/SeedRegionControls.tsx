import { Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { regionOffsetRange } from '../../../../simulation/seeding/seedRegion';
import type {
  SeedRegion,
  VolumeSeedRegion,
} from '../../../../simulation/seeding/seedTypes';
import { ControlRow } from '../../layout/ControlRow';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { PopoverButton } from '../../ui/PopoverButton';
import {
  InlineActionButton,
  InlineActionGroup,
} from '../../ui/InlineActionGroup';
import { Slider } from '../../ui/Slider';
import { SeedRegionShortcutControls } from './SeedRegionShortcutControls';
import {
  axisGridSize,
  centerRegion,
  createFullRegion,
  createProportionalRegion,
  equalizeRegion,
  getRegionAspect,
  getRegionAxes,
  getRegionScalePercent,
  regionHasEqualSides,
  regionIsCentered,
  regionMatchesGrid,
  type RegionAxis,
  type RegionDimensions,
} from './seedRegionGeometry';
import './SeedParameterControls.css';
import './SeedRegionControls.css';

type SeedRegionControlsProps = {
  dimensions: RegionDimensions;
  label: ReactNode;
  region: SeedRegion | VolumeSeedRegion;
  onChange: (region: SeedRegion | VolumeSeedRegion) => void;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
  variant?: 'compact' | 'full';
};

export function SeedRegionControls({
  dimensions,
  label,
  onChange,
  onInteractionEnd,
  onInteractionStart,
  region,
  variant = 'full',
}: SeedRegionControlsProps) {
  const keyedRegion = region as VolumeSeedRegion;
  const axes = getRegionAxes(dimensions);
  const isFull = regionMatchesGrid(axes, dimensions, keyedRegion);
  const isCentered = regionIsCentered(axes, keyedRegion);
  const isEqual = regionHasEqualSides(axes, keyedRegion);
  const update = (
    key: keyof VolumeSeedRegion,
    value: number,
  ) => {
    onInteractionStart?.();
    onChange({ ...region, [key]: value });
  };
  if (variant === 'compact') {
    return (
      <CompactSeedRegionControls
        axes={axes}
        dimensions={dimensions}
        label={label}
        region={region}
        onChange={onChange}
        onInteractionEnd={onInteractionEnd}
        onInteractionStart={onInteractionStart}
      />
    );
  }

  return (
    <div className="seed-parameter-controls">
      <ControlFieldRow label={label}>
        <InlineActionGroup ariaLabel="Seed area actions">
          <InlineActionButton
            aria-label="Use full seed area"
            disabled={isFull}
            onClick={() => onChange(
              createFullRegion(region, dimensions),
            )}
          >
            Full
          </InlineActionButton>
          <InlineActionButton
            aria-label="Center seed area"
            disabled={isCentered}
            onClick={() => onChange(centerRegion(region))}
          >
            Center
          </InlineActionButton>
          <InlineActionButton
            aria-label="Equalize seed area dimensions"
            disabled={isEqual}
            onClick={() => onChange(equalizeRegion(region, axes))}
          >
            Equalize
          </InlineActionButton>
        </InlineActionGroup>
      </ControlFieldRow>

      <SeedRegionSliders
        axes={axes}
        dimensions={dimensions}
        region={keyedRegion}
        onInteractionEnd={onInteractionEnd}
        onInteractionStart={onInteractionStart}
        onUpdate={update}
      />
    </div>
  );
}

function CompactSeedRegionControls({
  axes,
  dimensions,
  label,
  onChange,
  onInteractionEnd,
  onInteractionStart,
  region,
}: Omit<SeedRegionControlsProps, 'variant'> & {
  axes: readonly RegionAxis[];
}) {
  const keyedRegion = region as VolumeSeedRegion;
  const aspect = getRegionAspect(axes, dimensions, keyedRegion);
  const scale = getRegionScalePercent(
    axes,
    dimensions,
    keyedRegion,
    aspect,
  );
  const update = (
    key: keyof VolumeSeedRegion,
    value: number,
  ) => {
    onInteractionStart?.();
    onChange({ ...region, [key]: value });
  };
  const updateRegion = (
    nextRegion: SeedRegion | VolumeSeedRegion,
  ) => {
    onInteractionStart?.();
    onChange(nextRegion);
  };
  const effectiveAspect = aspect ?? 'fit';

  return (
    <ControlFieldRow
      className="compact-seed-region-control"
      label={label}
    >
      <div className="compact-seed-region-actions">
        <SeedRegionShortcutControls
          dimensions={dimensions}
          region={region}
          onChange={onChange}
        />

        <PopoverButton
          label="Configure seed area"
          className="compact-seed-region-settings"
          icon={<Settings2 aria-hidden="true" size={14} strokeWidth={2.25} />}
          popoverLabel="Seed area configuration"
          popoverClassName="seed-region-popover"
        >
          <div className="seed-region-popover-heading">
            <span>Area</span>
            <InlineActionGroup ariaLabel="Seed area actions">
              <InlineActionButton
                aria-label="Use full seed area"
                disabled={regionMatchesGrid(axes, dimensions, keyedRegion)}
                onClick={() => onChange(
                  createFullRegion(region, dimensions),
                )}
              >
                Full
              </InlineActionButton>
              <InlineActionButton
                aria-label="Center seed area"
                disabled={regionIsCentered(axes, keyedRegion)}
                onClick={() => onChange(centerRegion(region))}
              >
                Center
              </InlineActionButton>
              <InlineActionButton
                aria-label="Equalize seed area dimensions"
                disabled={regionHasEqualSides(axes, keyedRegion)}
                onClick={() => onChange(equalizeRegion(region, axes))}
              >
                Equalize
              </InlineActionButton>
            </InlineActionGroup>
          </div>
          <div className="seed-parameter-controls">
            <RegionSlider
              label="Scale"
              max={100}
              min={1}
              unit="%"
              value={scale}
              onChange={(value) => updateRegion(
                createProportionalRegion(
                  region,
                  axes,
                  dimensions,
                  effectiveAspect,
                  value,
                ),
              )}
              onInteractionEnd={onInteractionEnd}
              onInteractionStart={onInteractionStart}
            />
            <SeedRegionSliders
              axes={axes}
              dimensions={dimensions}
              region={keyedRegion}
              onInteractionEnd={onInteractionEnd}
              onInteractionStart={onInteractionStart}
              onUpdate={update}
            />
          </div>
        </PopoverButton>
      </div>
    </ControlFieldRow>
  );
}

function SeedRegionSliders({
  axes,
  dimensions,
  onInteractionEnd,
  onInteractionStart,
  onUpdate,
  region,
}: {
  axes: readonly RegionAxis[];
  dimensions: RegionDimensions;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
  onUpdate: (key: keyof VolumeSeedRegion, value: number) => void;
  region: VolumeSeedRegion;
}) {
  return (
    <>
      {axes.map((axis) => (
        <RegionSlider
          key={axis.dimension}
          label={axis.label}
          max={axisGridSize(dimensions, axis)}
          min={1}
          value={region[axis.dimension]}
          onChange={(value) => onUpdate(axis.dimension, value)}
          onInteractionEnd={onInteractionEnd}
          onInteractionStart={onInteractionStart}
        />
      ))}

      {axes.map((axis) => {
        const gridSize = axisGridSize(dimensions, axis);
        const offsetRange = regionOffsetRange(
          gridSize,
          region[axis.dimension],
        );

        // A side as long as the grid has nowhere to move, so its offset is
        // locked at zero until the side shrinks.
        return (
          <RegionSlider
            key={axis.offset}
            disabled={offsetRange.min === offsetRange.max}
            label={axis.offsetLabel}
            max={offsetRange.max}
            min={offsetRange.min}
            value={region[axis.offset]}
            onChange={(value) => onUpdate(axis.offset, value)}
            onInteractionEnd={onInteractionEnd}
            onInteractionStart={onInteractionStart}
          />
        );
      })}
    </>
  );
}

function RegionSlider({
  disabled = false,
  label,
  max,
  min,
  onChange,
  onInteractionEnd,
  onInteractionStart,
  unit,
  value,
}: {
  disabled?: boolean;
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
        ? 'seed-parameter-row seed-region-row is-disabled'
        : 'seed-parameter-row seed-region-row'}
    >
      <span>{label}</span>
      <Slider
        aria-label={`Seed area ${label.toLowerCase()}`}
        disabled={disabled}
        max={max}
        min={min}
        step={1}
        value={value}
        valueInput={{
          ariaLabel: `Seed area ${label.toLowerCase()} value`,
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
