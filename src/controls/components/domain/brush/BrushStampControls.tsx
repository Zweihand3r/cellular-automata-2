import { Eye } from 'lucide-react';
import { BRUSH_STAMP_MODE_OPTIONS } from '../../../../constants/brushOptions';
import type { VisualLayerId } from '../../../../constants/visualLayers';
import type { BrushStampMode } from '../../../../simulation/brush/brushTypes';
import { getMaximumActiveRuleStateCount } from '../../../../simulation/rules/ruleSplit';
import { getRefractoryStateCount } from '../../../../simulation/rules/ruleStateCount';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { ControlOverrideNote } from '../../layout/ControlOverrideNote';
import { ControlRow } from '../../layout/ControlRow';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import { InlineIconToggle } from '../../ui/InlineIconToggle';
import { Slider } from '../../ui/Slider';
import './BrushStampControls.css';

export function BrushStampControls() {
  const brushStampMode = useInstrumentStore((state) => state.brushStampMode);
  const brushAgeStep = useInstrumentStore((state) => state.brushAgeStep);
  const brushTrailStep = useInstrumentStore((state) => state.brushTrailStep);
  const brushRefractoryState = useInstrumentStore(
    (state) => state.brushRefractoryState,
  );
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const stateCount = useInstrumentStore((state) => state.rule.stateCount);
  const ruleSplit = useInstrumentStore((state) => state.ruleSplit);
  const setBrushStampMode = useInstrumentStore((state) => state.setBrushStampMode);
  const setBrushAgeStep = useInstrumentStore((state) => state.setBrushAgeStep);
  const setBrushTrailStep = useInstrumentStore((state) => state.setBrushTrailStep);
  const setBrushRefractoryState = useInstrumentStore(
    (state) => state.setBrushRefractoryState,
  );
  const effectiveStateCount = getMaximumActiveRuleStateCount(
    stateCount,
    ruleSplit,
  );
  const refractoryStateCount = getRefractoryStateCount(effectiveStateCount);

  return (
    <>
      <div className="brush-stamp-state-control">
        <span className="brush-stamp-state-label">
          <span>Paint as</span>
          <BrushStampLayerShortcut stampMode={brushStampMode} />
        </span>
        <ButtonGroup
          ariaLabel="Paint cells with the left mouse button"
          className="brush-stamp-state-options"
          sizing="content"
        >
          {BRUSH_STAMP_MODE_OPTIONS.map((option) => {
            const unavailable = option.value === 'refractory'
              && refractoryStateCount <= 0;

            return (
              <ButtonGroupToggle
                key={option.value}
                disabled={unavailable}
                pressed={brushStampMode === option.value}
                title={unavailable ? `C${effectiveStateCount} has no refractory states` : option.label}
                onToggle={() => setBrushStampMode(option.value)}
              >
                {option.label}
              </ButtonGroupToggle>
            );
          })}
        </ButtonGroup>
      </div>

      {brushStampMode === 'alive' && (
        <BrushStampStepControl
          label="Age step"
          length={ageLength}
          mode="alive"
          value={Math.min(brushAgeStep, ageLength)}
          onChange={setBrushAgeStep}
        />
      )}

      {brushStampMode === 'trail' && (
        <BrushStampStepControl
          label="Trails step"
          length={trailLength}
          mode="trail"
          value={Math.min(brushTrailStep, trailLength)}
          onChange={setBrushTrailStep}
        />
      )}

      {brushStampMode === 'refractory' && refractoryStateCount > 0 && (
        <BrushStampStepControl
          label="Steps remaining"
          length={refractoryStateCount}
          min={1}
          mode="refractory"
          value={Math.min(brushRefractoryState, refractoryStateCount)}
          onChange={setBrushRefractoryState}
        />
      )}

      {brushStampMode === 'refractory' && refractoryStateCount <= 0 && (
        <ControlOverrideNote>
          C{effectiveStateCount} has no refractory states. Choose another paint state.
        </ControlOverrideNote>
      )}
    </>
  );
}

function BrushStampLayerShortcut({
  stampMode,
}: {
  stampMode: BrushStampMode;
}) {
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const setVisualLayerEnabled = useInstrumentStore(
    (state) => state.setVisualLayerEnabled,
  );
  const target = BRUSH_STAMP_LAYER_TARGETS[stampMode];
  const isActive = visualLayers[target.layer];

  return (
    <InlineIconToggle
      icon={Eye}
      label={`Enable ${target.label} visual layer`}
      pressed={isActive}
      pressedLabel={`${target.label} visual layer enabled`}
      onToggle={() => setVisualLayerEnabled(target.layer, true)}
    />
  );
}

const BRUSH_STAMP_LAYER_TARGETS: Record<
  BrushStampMode,
  { label: string; layer: VisualLayerId }
> = {
  alive: { label: 'Age', layer: 'age' },
  trail: { label: 'Trails', layer: 'trails' },
  refractory: { label: 'Refractory', layer: 'refractory' },
};

function BrushStampStepControl({
  label,
  length,
  min = 0,
  mode,
  onChange,
  value,
}: {
  label: string;
  length: number;
  min?: number;
  mode: BrushStampMode;
  onChange: (value: number) => void;
  value: number;
}) {
  return (
    <ControlRow className="brush-stamp-step-control">
      <span>{label}</span>
      <div className="brush-stamp-step-editor">
        <Slider
          aria-label={`${label} for ${mode} brush paint`}
          max={length}
          min={min}
          step="1"
          value={value}
          valueInput={{
            ariaLabel: `${label} for ${mode} brush paint`,
            onChange,
          }}
        />
        <span className="brush-stamp-step-limit" aria-hidden="true">
          / {length}
        </span>
      </div>
    </ControlRow>
  );
}
