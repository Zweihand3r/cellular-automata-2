import {
  clampPatternRepeatPlacement,
  getMaxPatternRepeatCount,
  getMaxPatternRepeatGap,
  getPatternPlacementOffsetRange,
  getPatternRepeatFootprint,
  type PatternPlacementMode,
  type PatternPlacementSettings,
} from '../../../../simulation/patterns/patternPlacement';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { ControlRow } from '../../layout/ControlRow';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import { Slider } from '../../ui/Slider';
import './PatternPlacementControls.css';

type PatternDimensions = {
  height: number;
  width: number;
};

export function PatternPlacementControls({
  dimensions,
  footprint,
  onChange,
  placement,
}: {
  dimensions: PatternDimensions;
  footprint: PatternDimensions;
  onChange: (placement: PatternPlacementSettings) => void;
  placement: PatternPlacementSettings;
}) {
  const safeDimensions = normalizeDimensions(dimensions);
  const safeFootprint = normalizeDimensions(footprint);
  const repeatPlacement = clampPatternRepeatPlacement({
    patternHeight: safeFootprint.height,
    patternWidth: safeFootprint.width,
    placement,
    targetHeight: safeDimensions.height,
    targetWidth: safeDimensions.width,
  });
  const isRepeated = placement.mode === 'repeat';
  const activePlacement = isRepeated ? repeatPlacement : placement;
  const placementFootprint = isRepeated
    ? getPatternRepeatFootprint({
        columns: repeatPlacement.columns,
        gapX: repeatPlacement.gapX,
        gapY: repeatPlacement.gapY,
        patternHeight: safeFootprint.height,
        patternWidth: safeFootprint.width,
        rows: repeatPlacement.rows,
      })
    : safeFootprint;
  const xOffsetRange = getPatternPlacementOffsetRange(
    placementFootprint.width,
    safeDimensions.width,
  );
  const yOffsetRange = getPatternPlacementOffsetRange(
    placementFootprint.height,
    safeDimensions.height,
  );
  const maxColumns = getMaxPatternRepeatCount(
    safeFootprint.width,
    safeDimensions.width,
  );
  const maxRows = getMaxPatternRepeatCount(
    safeFootprint.height,
    safeDimensions.height,
  );
  const updatePlacement = (
    key: keyof PatternPlacementSettings,
    value: number,
  ) => {
    onChange({ ...activePlacement, [key]: value });
  };
  const setMode = (mode: PatternPlacementMode) => {
    if (mode === placement.mode) {
      return;
    }

    onChange(mode === 'repeat'
      ? { ...repeatPlacement, mode }
      : { ...placement, mode });
  };

  return (
    <div className="pattern-placement-controls">
      <ControlFieldRow label="Placement">
        <ButtonGroup ariaLabel="Pattern placement mode" sizing="content">
          <ButtonGroupToggle
            pressed={!isRepeated}
            onToggle={() => setMode('single')}
          >
            Single
          </ButtonGroupToggle>
          <ButtonGroupToggle
            pressed={isRepeated}
            onToggle={() => setMode('repeat')}
          >
            Repeat
          </ButtonGroupToggle>
        </ButtonGroup>
      </ControlFieldRow>

      {isRepeated && (
        <>
          <PlacementSlider
            label="Columns"
            max={maxColumns}
            min={1}
            value={repeatPlacement.columns}
            onChange={(value) => updatePlacement('columns', value)}
          />
          <PlacementSlider
            label="Rows"
            max={maxRows}
            min={1}
            value={repeatPlacement.rows}
            onChange={(value) => updatePlacement('rows', value)}
          />
          <PlacementSlider
            label="X Gap"
            max={getMaxPatternRepeatGap(
              safeFootprint.width,
              repeatPlacement.columns,
              safeDimensions.width,
            )}
            min={0}
            value={repeatPlacement.gapX}
            onChange={(value) => updatePlacement('gapX', value)}
          />
          <PlacementSlider
            label="Y Gap"
            max={getMaxPatternRepeatGap(
              safeFootprint.height,
              repeatPlacement.rows,
              safeDimensions.height,
            )}
            min={0}
            value={repeatPlacement.gapY}
            onChange={(value) => updatePlacement('gapY', value)}
          />
        </>
      )}

      <PlacementSlider
        label="X Offset"
        max={xOffsetRange.max}
        min={xOffsetRange.min}
        value={activePlacement.xOffset}
        onChange={(value) => updatePlacement('xOffset', value)}
      />
      <PlacementSlider
        label="Y Offset"
        max={yOffsetRange.max}
        min={yOffsetRange.min}
        value={activePlacement.yOffset}
        onChange={(value) => updatePlacement('yOffset', value)}
      />
    </div>
  );
}

function PlacementSlider({
  label,
  max,
  min,
  onChange,
  value,
}: {
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  value: number;
}) {
  const ariaLabel = `Pattern placement ${label.toLowerCase()}`;

  return (
    <ControlRow className="pattern-placement-row">
      <span>{label}</span>
      <Slider
        aria-label={ariaLabel}
        max={max}
        min={min}
        step={1}
        value={value}
        valueInput={{
          ariaLabel: `${ariaLabel} value`,
          onChange,
        }}
      />
    </ControlRow>
  );
}

function normalizeDimensions(dimensions: PatternDimensions) {
  return {
    height: Math.max(1, Math.floor(dimensions.height)),
    width: Math.max(1, Math.floor(dimensions.width)),
  };
}
