import { createPortal } from 'react-dom';
import { Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { regionOffsetRange } from '../../../../simulation/seeding/seedRegion';
import type {
  SeedRegion,
  VolumeSeedRegion,
} from '../../../../simulation/seeding/seedTypes';
import { ControlRow } from '../../layout/ControlRow';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { Button } from '../../ui/Button';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import {
  InlineActionButton,
  InlineActionGroup,
} from '../../ui/InlineActionGroup';
import { Slider } from '../../ui/Slider';
import { PopoverSurface } from '../../ui/PopoverSurface';
import { useAnchoredPopover } from '../../../hooks/useAnchoredPopover';
import './SeedParameterControls.css';
import './SeedRegionControls.css';

type RegionDimensions = {
  depth?: number;
  height: number;
  width: number;
};

type SeedRegionControlsProps = {
  dimensions: RegionDimensions;
  label: ReactNode;
  region: SeedRegion | VolumeSeedRegion;
  onChange: (region: SeedRegion | VolumeSeedRegion) => void;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
  variant?: 'compact' | 'full';
};

const AXES = [
  {
    dimension: 'width',
    label: 'Width',
    offset: 'xOffset',
    offsetLabel: 'X Offset',
  },
  {
    dimension: 'height',
    label: 'Height',
    offset: 'yOffset',
    offsetLabel: 'Y Offset',
  },
  {
    dimension: 'depth',
    label: 'Depth',
    offset: 'zOffset',
    offsetLabel: 'Z Offset',
  },
] as const;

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
  const axes = AXES.filter(({ dimension }) => (
    dimensions[dimension] !== undefined
  ));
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

type RegionAxis = (typeof AXES)[number];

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
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover();
  const aspect = getRegionAspect(axes, dimensions, keyedRegion);
  const isFull = isMaximumRegion(
    axes,
    dimensions,
    keyedRegion,
    aspect,
  );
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
  const applyShortcut = (
    size: 'full' | 'inset',
    nextAspect: 'equal' | 'fit',
  ) => {
    const nextScale = size === 'full' ? 100 : scale === 100 ? 60 : scale;

    onChange(createProportionalRegion(
      region,
      axes,
      dimensions,
      nextAspect,
      nextScale,
    ));
  };
  const effectiveAspect = aspect ?? 'fit';
  const effectiveSize = isFull ? 'full' : 'inset';
  const isVolume = dimensions.depth !== undefined;
  const applySizeShortcut = (size: 'full' | 'inset') => {
    if (!isVolume) {
      applyShortcut(size, effectiveAspect);
      return;
    }

    onChange(
      size === 'full'
        ? createFullRegion(region, dimensions)
        : createProportionalRegion(
            region,
            axes,
            dimensions,
            'equal',
            scale === 100 ? 60 : scale,
          ),
    );
  };

  return (
    <>
      <ControlFieldRow
        className="compact-seed-region-control"
        label={label}
      >
        <div className="compact-seed-region-actions">
          <ButtonGroup ariaLabel="Seed area size" sizing="content">
            <ButtonGroupToggle
              pressed={isFull}
              onToggle={() => applySizeShortcut('full')}
            >
              Full
            </ButtonGroupToggle>
            <ButtonGroupToggle
              pressed={!isFull}
              onToggle={() => applySizeShortcut('inset')}
            >
              Inset
            </ButtonGroupToggle>
          </ButtonGroup>

          {isVolume ? (
            <Button
              aria-label="Equalize seed area dimensions"
              className="compact-seed-region-equalize"
              disabled={regionHasEqualSides(axes, keyedRegion)}
              onClick={() => onChange(equalizeRegion(region, axes))}
            >
              Equalize
            </Button>
          ) : (
            <ButtonGroup ariaLabel="Seed area aspect" sizing="content">
              <ButtonGroupToggle
                pressed={aspect === 'fit'}
                onToggle={() => applyShortcut(effectiveSize, 'fit')}
              >
                Fit
              </ButtonGroupToggle>
              <ButtonGroupToggle
                pressed={aspect === 'equal'}
                onToggle={() => applyShortcut(effectiveSize, 'equal')}
              >
                Equal
              </ButtonGroupToggle>
            </ButtonGroup>
          )}

          <Button
            ref={triggerRef}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-label="Configure seed area"
            className="compact-seed-region-settings"
            icon={<Settings2 aria-hidden="true" size={14} strokeWidth={2.25} />}
            title="Configure seed area"
            onClick={(event) => (
              isOpen
                ? closePopover()
                : openPopover({ focusPopover: event.detail === 0 })
            )}
          />
        </div>
      </ControlFieldRow>

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          aria-label="Seed area configuration"
          className="seed-region-popover"
          role="dialog"
          style={position}
          tabIndex={-1}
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
        </PopoverSurface>,
        document.body,
      )}
    </>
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

        return (
          <RegionSlider
            key={axis.offset}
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

function getRegionAspect(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
): 'equal' | 'fit' | null {
  const isGridSized = axes.every((axis) => (
    region[axis.dimension] === axisGridSize(dimensions, axis)
  ));

  if (isGridSized) {
    return 'fit';
  }

  const firstSize = region[axes[0].dimension];

  if (axes.every((axis) => region[axis.dimension] === firstSize)) {
    return 'equal';
  }

  const scale = getFitScale(axes, dimensions, region);
  const isFit = axes.every((axis) => (
    Math.abs(
      region[axis.dimension]
      - scaledDimension(axisGridSize(dimensions, axis), scale),
    ) <= 1
  ));

  return isFit ? 'fit' : null;
}

function isMaximumRegion(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
  aspect: 'equal' | 'fit' | null,
) {
  if (aspect === 'equal') {
    const shortestSide = Math.min(
      ...axes.map((axis) => axisGridSize(dimensions, axis)),
    );

    return axes.every((axis) => (
      region[axis.dimension] === shortestSide
    ));
  }

  return aspect === 'fit' && axes.every((axis) => (
    region[axis.dimension] === axisGridSize(dimensions, axis)
  ));
}

function getRegionScalePercent(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
  aspect: 'equal' | 'fit' | null,
) {
  if (aspect === 'equal') {
    const shortestSide = Math.min(
      ...axes.map((axis) => axisGridSize(dimensions, axis)),
    );

    return clampScalePercent(
      region[axes[0].dimension] / shortestSide * 100,
    );
  }

  return clampScalePercent(
    getFitScale(axes, dimensions, region) * 100,
  );
}

function getFitScale(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
) {
  return Math.min(
    ...axes.map((axis) => (
      region[axis.dimension] / axisGridSize(dimensions, axis)
    )),
  );
}

function createProportionalRegion(
  region: SeedRegion | VolumeSeedRegion,
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  aspect: 'equal' | 'fit',
  scalePercent: number,
): SeedRegion | VolumeSeedRegion {
  const scale = Math.min(100, Math.max(1, scalePercent)) / 100;
  const shortestSide = Math.min(
    ...axes.map((axis) => axisGridSize(dimensions, axis)),
  );
  const nextRegion = { ...region } as VolumeSeedRegion;

  for (const axis of axes) {
    nextRegion[axis.dimension] = aspect === 'equal'
      ? scaledDimension(shortestSide, scale)
      : scaledDimension(axisGridSize(dimensions, axis), scale);
    nextRegion[axis.offset] = 0;
  }

  return nextRegion;
}

function scaledDimension(dimension: number, scale: number) {
  return Math.max(1, Math.round(dimension * scale));
}

function regionMatchesGrid(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
) {
  return axes.every((axis) => (
    region[axis.dimension] === axisGridSize(dimensions, axis)
    && region[axis.offset] === 0
  ));
}

function regionIsCentered(
  axes: readonly RegionAxis[],
  region: VolumeSeedRegion,
) {
  return axes.every((axis) => region[axis.offset] === 0);
}

function regionHasEqualSides(
  axes: readonly RegionAxis[],
  region: VolumeSeedRegion,
) {
  const firstSize = region[axes[0].dimension];

  return axes.every((axis) => region[axis.dimension] === firstSize);
}

function equalizeRegion(
  region: SeedRegion | VolumeSeedRegion,
  axes: readonly RegionAxis[],
): SeedRegion | VolumeSeedRegion {
  const keyedRegion = region as VolumeSeedRegion;
  const size = Math.min(
    ...axes.map((axis) => keyedRegion[axis.dimension]),
  );
  const nextRegion = { ...region } as VolumeSeedRegion;

  for (const axis of axes) {
    nextRegion[axis.dimension] = size;
  }

  return nextRegion;
}

function clampScalePercent(value: number) {
  const safeValue = Number.isFinite(value) ? Math.round(value) : 100;

  return Math.min(100, Math.max(1, safeValue));
}

function axisGridSize(
  dimensions: RegionDimensions,
  axis: RegionAxis,
) {
  return Math.max(1, dimensions[axis.dimension] ?? 1);
}

function createFullRegion(
  region: SeedRegion | VolumeSeedRegion,
  dimensions: RegionDimensions,
): SeedRegion | VolumeSeedRegion {
  const fullRegion = {
    ...region,
    height: Math.max(1, dimensions.height),
    width: Math.max(1, dimensions.width),
    xOffset: 0,
    yOffset: 0,
  };

  return dimensions.depth === undefined
    ? fullRegion
    : {
        ...fullRegion,
        depth: Math.max(1, dimensions.depth),
        zOffset: 0,
      };
}

function centerRegion(
  region: SeedRegion | VolumeSeedRegion,
): SeedRegion | VolumeSeedRegion {
  return 'depth' in region
    ? {
        ...region,
        xOffset: 0,
        yOffset: 0,
        zOffset: 0,
      }
    : {
        ...region,
        xOffset: 0,
        yOffset: 0,
      };
}

function RegionSlider({
  label,
  max,
  min,
  onChange,
  onInteractionEnd,
  onInteractionStart,
  unit,
  value,
}: {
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
    <ControlRow className="seed-parameter-row">
      <span>{label}</span>
      <Slider
        aria-label={`Seed area ${label.toLowerCase()}`}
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
