import { Eye } from 'lucide-react';
import { BRUSH_STAMP_MODE_OPTIONS } from '../../../../constants/brushOptions';
import type { ShadingMode } from '../../../../constants/visualPresets';
import type { BrushStampMode } from '../../../../simulation/brush/brushTypes';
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
import { visualLayersToLegacyShadingMode } from '../../../../visual/visualLayerCompatibility';

export type BrushStampControlsProps = {
  showShadingShortcut?: boolean;
};

export function BrushStampControls({
  showShadingShortcut = false,
}: BrushStampControlsProps) {
  const brushStampMode = useInstrumentStore((state) => state.brushStampMode);
  const brushAgeStep = useInstrumentStore((state) => state.brushAgeStep);
  const brushTrailStep = useInstrumentStore((state) => state.brushTrailStep);
  const brushRefractoryState = useInstrumentStore(
    (state) => state.brushRefractoryState,
  );
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const stateCount = useInstrumentStore((state) => state.rule.stateCount);
  const setBrushStampMode = useInstrumentStore((state) => state.setBrushStampMode);
  const setBrushAgeStep = useInstrumentStore((state) => state.setBrushAgeStep);
  const setBrushTrailStep = useInstrumentStore((state) => state.setBrushTrailStep);
  const setBrushRefractoryState = useInstrumentStore(
    (state) => state.setBrushRefractoryState,
  );
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  return (
    <>
      <div className="brush-stamp-state-control">
        <span className="brush-stamp-state-label">
          <span>Paint as</span>
          {showShadingShortcut && (
            <BrushStampShadingShortcut stampMode={brushStampMode} />
          )}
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
                title={unavailable ? `C${stateCount} has no refractory states` : option.label}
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
          C{stateCount} has no refractory states. Choose another paint state.
        </ControlOverrideNote>
      )}
    </>
  );
}

function BrushStampShadingShortcut({
  stampMode,
}: {
  stampMode: BrushStampMode;
}) {
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const shadingMode = visualLayersToLegacyShadingMode(visualLayers);
  const applyLegacyShadingMode = useInstrumentStore(
    (state) => state.applyLegacyShadingMode,
  );
  const target = BRUSH_STAMP_SHADING_TARGETS[stampMode];
  const isActive = shadingMode === target.mode;

  return (
    <InlineIconToggle
      icon={Eye}
      label={`Switch shading to ${target.label}`}
      pressed={isActive}
      pressedLabel={`${target.label} shading active`}
      onToggle={() => applyLegacyShadingMode(target.mode)}
    />
  );
}

const BRUSH_STAMP_SHADING_TARGETS: Record<
  BrushStampMode,
  { label: string; mode: ShadingMode }
> = {
  alive: { label: 'Age', mode: 'age' },
  trail: { label: 'Trails', mode: 'decay' },
  refractory: { label: 'Refractory', mode: 'refractory' },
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
