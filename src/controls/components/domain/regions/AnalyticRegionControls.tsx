import {
  createDefaultRuleSplitSelector,
  createRuleSplitAnalyticAreaSelector,
  createRuleSplitAnalyticBandSelector,
  createRuleSplitAnalyticLineSelector,
  RULE_SPLIT_LINE_ANGLE_MAX,
  RULE_SPLIT_LINE_ANGLE_MIN,
  type RuleSplitAnalyticAreaSelector,
  type RuleSplitAnalyticBandSelector,
  type RuleSplitAnalyticLineSelector,
  type RuleSplitSelector,
} from '../../../../simulation/rules/ruleSplit';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { ControlRow } from '../../layout/ControlRow';
import { Select } from '../../ui/select/Select';
import { Slider } from '../../ui/Slider';
import { Switch } from '../../ui/Switch';
import { AnalyticRegionGeometryActions } from './AnalyticRegionGeometryActions';
import {
  getAnalyticRegionAreaScalePercent,
  scaleAnalyticRegionArea,
  type AnalyticRegionGridDimensions,
} from './analyticRegionGeometry';

const SHAPE_OPTIONS = [
  { label: 'Line', value: 'line' },
  { label: 'Band', value: 'band' },
  { label: 'Ellipse', value: 'ellipse' },
  { label: 'Rectangle', value: 'rectangle' },
  { label: 'Diamond', value: 'diamond' },
] as const;

const LINE_PRESET_OPTIONS = [
  { label: 'Vertical', value: 90 },
  { label: 'Horizontal', value: 0 },
  { label: 'Diagonal /', value: 135 },
  { label: 'Diagonal \\', value: 45 },
] as const;

export type AnalyticRegionControlsProps = {
  dimensions: AnalyticRegionGridDimensions;
  selector: RuleSplitSelector;
  onChange: (selector: RuleSplitSelector) => void;
};

export function AnalyticRegionControls({
  dimensions,
  selector,
  onChange,
}: AnalyticRegionControlsProps) {
  return (
    <>
      <ControlFieldRow label="Shape">
        <Select
          ariaLabel="Region shape"
          options={SHAPE_OPTIONS}
          value={selector.shape}
          onChange={(shape) => {
            onChange(createDefaultRuleSplitSelector(
              shape,
              selector.inverted,
            ));
          }}
        />
      </ControlFieldRow>

      <AnalyticRegionGeometryActions
        dimensions={dimensions}
        selector={selector}
        onChange={onChange}
      />

      {selector.shape === 'line' && (
        <LineRegionControls selector={selector} onChange={onChange} />
      )}

      {selector.shape === 'band' && (
        <BandRegionControls selector={selector} onChange={onChange} />
      )}

      {selector.shape !== 'line' && selector.shape !== 'band' && (
        <AreaRegionControls selector={selector} onChange={onChange} />
      )}

      <Switch
        checked={selector.inverted}
        label="Invert regions"
        onChange={(inverted) => onChange({ ...selector, inverted })}
      />
    </>
  );
}

function LineRegionControls({
  selector,
  onChange,
}: {
  selector: RuleSplitAnalyticLineSelector;
  onChange: (selector: RuleSplitSelector) => void;
}) {
  return (
    <LinePlacementControls
      angleDegrees={selector.angleDegrees}
      position={selector.position}
      onAngleChange={(angleDegrees) => {
        onChange(createRuleSplitAnalyticLineSelector({
          ...selector,
          angleDegrees,
        }));
      }}
      onPositionChange={(position) => {
        onChange(createRuleSplitAnalyticLineSelector({
          ...selector,
          position,
        }));
      }}
    />
  );
}

function BandRegionControls({
  selector,
  onChange,
}: {
  selector: RuleSplitAnalyticBandSelector;
  onChange: (selector: RuleSplitSelector) => void;
}) {
  return (
    <>
      <LinePlacementControls
        angleDegrees={selector.angleDegrees}
        position={selector.position}
        onAngleChange={(angleDegrees) => {
          onChange(createRuleSplitAnalyticBandSelector({
            ...selector,
            angleDegrees,
          }));
        }}
        onPositionChange={(position) => {
          onChange(createRuleSplitAnalyticBandSelector({
            ...selector,
            position,
          }));
        }}
      />
      <PercentSlider
        label="Width"
        max={200}
        min={1}
        value={selector.width * 100}
        onChange={(width) => {
          onChange(createRuleSplitAnalyticBandSelector({
            ...selector,
            width: width / 100,
          }));
        }}
      />
    </>
  );
}

function AreaRegionControls({
  selector,
  onChange,
}: {
  selector: RuleSplitAnalyticAreaSelector;
  onChange: (selector: RuleSplitSelector) => void;
}) {
  const setSelectorValue = (
    values: Partial<RuleSplitAnalyticAreaSelector>,
  ) => {
    onChange(createRuleSplitAnalyticAreaSelector({
      ...selector,
      ...values,
    }));
  };

  return (
    <>
      <PercentSlider
        label="Scale"
        max={200}
        min={1}
        value={getAnalyticRegionAreaScalePercent(selector)}
        onChange={(scalePercent) => {
          onChange(scaleAnalyticRegionArea(selector, scalePercent));
        }}
      />
      <PercentSlider
        label="Center X"
        max={100}
        min={0}
        value={selector.centerX * 100}
        onChange={(centerX) => setSelectorValue({ centerX: centerX / 100 })}
      />
      <PercentSlider
        label="Center Y"
        max={100}
        min={0}
        value={selector.centerY * 100}
        onChange={(centerY) => setSelectorValue({ centerY: centerY / 100 })}
      />
      <PercentSlider
        label="Width"
        max={200}
        min={1}
        value={selector.width * 100}
        onChange={(width) => setSelectorValue({ width: width / 100 })}
      />
      <PercentSlider
        label="Height"
        max={200}
        min={1}
        value={selector.height * 100}
        onChange={(height) => setSelectorValue({ height: height / 100 })}
      />
    </>
  );
}

function LinePlacementControls({
  angleDegrees,
  position,
  onAngleChange,
  onPositionChange,
}: {
  angleDegrees: number;
  position: number;
  onAngleChange: (angleDegrees: number) => void;
  onPositionChange: (position: number) => void;
}) {
  const linePreset = LINE_PRESET_OPTIONS.find(
    (option) => option.value === angleDegrees,
  );

  return (
    <>
      <ControlFieldRow label="Orientation">
        <Select
          ariaLabel="Region orientation preset"
          options={LINE_PRESET_OPTIONS}
          triggerLabel={linePreset?.label ?? `${String(angleDegrees)} deg`}
          value={angleDegrees}
          onChange={onAngleChange}
        />
      </ControlFieldRow>
      <ControlRow>
        <span>Angle</span>
        <Slider
          aria-label="Region angle"
          max={RULE_SPLIT_LINE_ANGLE_MAX}
          min={RULE_SPLIT_LINE_ANGLE_MIN}
          step={1}
          value={angleDegrees}
          valueInput={{
            ariaLabel: 'Region angle value',
            onChange: onAngleChange,
            suffix: ' deg',
          }}
        />
      </ControlRow>
      <PercentSlider
        label="Position"
        max={100}
        min={-100}
        value={position * 100}
        onChange={(value) => onPositionChange(value / 100)}
      />
    </>
  );
}

function PercentSlider({
  label,
  max,
  min,
  value,
  onChange,
}: {
  label: string;
  max: number;
  min: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <ControlRow>
      <span>{label}</span>
      <Slider
        aria-label={`Region ${label.toLocaleLowerCase()}`}
        max={max}
        min={min}
        step={1}
        value={Math.round(value)}
        valueInput={{
          ariaLabel: `Region ${label.toLocaleLowerCase()} value`,
          onChange,
          suffix: '%',
        }}
      />
    </ControlRow>
  );
}
