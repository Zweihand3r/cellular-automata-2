import {
  RULE_SPLIT_LAYOUT_CENTER_MAX,
  RULE_SPLIT_LAYOUT_CENTER_MIN,
  RULE_SPLIT_LINE_ANGLE_MAX,
  RULE_SPLIT_LINE_ANGLE_MIN,
  RULE_SPLIT_LINE_POSITION_MAX,
  RULE_SPLIT_LINE_POSITION_MIN,
  RULE_SPLIT_PHASE_MAX,
  RULE_SPLIT_PHASE_MIN,
  type RuleSplitPatternAspect,
  type RuleSplitRingShape,
} from '../../../../simulation/rules/ruleSplit';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { ControlRow } from '../../layout/ControlRow';
import { ButtonGroup, ButtonGroupToggle } from '../../ui/ButtonGroup';
import { Select } from '../../ui/select/Select';
import { Slider } from '../../ui/Slider';

const LINE_PRESET_OPTIONS = [
  { label: 'Vertical', value: 90 },
  { label: 'Horizontal', value: 0 },
  { label: 'Diagonal /', value: 135 },
  { label: 'Diagonal \\', value: 45 },
] as const;

const RING_SHAPE_OPTIONS: readonly { label: string; value: RuleSplitRingShape }[] = [
  { label: 'Circles', value: 'circle' },
  { label: 'Squares', value: 'square' },
  { label: 'Diamonds', value: 'diamond' },
];

export function RingShapeControls({
  shape,
  onChange,
}: {
  shape: RuleSplitRingShape;
  onChange: (shape: RuleSplitRingShape) => void;
}) {
  return (
    <ControlFieldRow label="Shape">
      <Select
        ariaLabel="Ring shape"
        options={RING_SHAPE_OPTIONS}
        value={shape}
        onChange={onChange}
      />
    </ControlFieldRow>
  );
}

export function PatternAspectControls({
  aspect,
  onChange,
}: {
  aspect: RuleSplitPatternAspect;
  onChange: (aspect: RuleSplitPatternAspect) => void;
}) {
  return (
    <ControlFieldRow label="Aspect">
      <ButtonGroup ariaLabel="Region pattern aspect" sizing="content">
        <ButtonGroupToggle
          pressed={aspect === 'fit'}
          onToggle={() => onChange('fit')}
        >
          Fit
        </ButtonGroupToggle>
        <ButtonGroupToggle
          pressed={aspect === 'equal'}
          onToggle={() => onChange('equal')}
        >
          Equal
        </ButtonGroupToggle>
      </ButtonGroup>
    </ControlFieldRow>
  );
}

export function CenterControls({
  centerX,
  centerY,
  onCenterXChange,
  onCenterYChange,
}: {
  centerX: number;
  centerY: number;
  onCenterXChange: (centerX: number) => void;
  onCenterYChange: (centerY: number) => void;
}) {
  return (
    <>
      <PercentSlider
        label="Center X"
        max={RULE_SPLIT_LAYOUT_CENTER_MAX * 100}
        min={RULE_SPLIT_LAYOUT_CENTER_MIN * 100}
        value={centerX * 100}
        onChange={(value) => onCenterXChange(value / 100)}
      />
      <PercentSlider
        label="Center Y"
        max={RULE_SPLIT_LAYOUT_CENTER_MAX * 100}
        min={RULE_SPLIT_LAYOUT_CENTER_MIN * 100}
        value={centerY * 100}
        onChange={(value) => onCenterYChange(value / 100)}
      />
    </>
  );
}

// Orientation presets and the angle they set, shared by Line, Band, Wave,
// and Bands.
export function AngleControls({
  angleDegrees,
  onChange,
}: {
  angleDegrees: number;
  onChange: (angleDegrees: number) => void;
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
          onChange={onChange}
        />
      </ControlFieldRow>
      <NumberSlider
        label="Angle"
        max={RULE_SPLIT_LINE_ANGLE_MAX}
        min={RULE_SPLIT_LINE_ANGLE_MIN}
        step={1}
        suffix=" deg"
        value={angleDegrees}
        onChange={onChange}
      />
    </>
  );
}

export function LinePlacementControls({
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
  return (
    <>
      <AngleControls angleDegrees={angleDegrees} onChange={onAngleChange} />
      <PercentSlider
        label="Position"
        max={RULE_SPLIT_LINE_POSITION_MAX * 100}
        min={RULE_SPLIT_LINE_POSITION_MIN * 100}
        value={position * 100}
        onChange={(value) => onPositionChange(value / 100)}
      />
    </>
  );
}

export function DegreeSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <NumberSlider
      label={label}
      max={RULE_SPLIT_PHASE_MAX}
      min={RULE_SPLIT_PHASE_MIN}
      step={1}
      suffix=" deg"
      value={value}
      onChange={onChange}
    />
  );
}

export function PercentSlider({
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
    <NumberSlider
      label={label}
      max={max}
      min={min}
      step={1}
      suffix="%"
      value={Math.round(value)}
      onChange={onChange}
    />
  );
}

export function NumberSlider({
  label,
  max,
  min,
  step,
  suffix,
  value,
  onChange,
}: {
  label: string;
  max: number;
  min: number;
  step: number;
  suffix?: string;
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
        step={step}
        value={value}
        valueInput={{
          ariaLabel: `Region ${label.toLocaleLowerCase()} value`,
          onChange,
          suffix,
        }}
      />
    </ControlRow>
  );
}
