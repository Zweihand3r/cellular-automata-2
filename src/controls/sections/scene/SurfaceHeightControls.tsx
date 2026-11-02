import type { CellSizingLayerId } from '../../../constants/cellSizing';
import { getRefractoryStateCount } from '../../../simulation/rules/ruleStateCount';
import { selectMaximumActiveRuleStateCount, useInstrumentStore } from '../../../state/useInstrumentStore';
import { CellMotionProfileControls } from '../../components/domain/visual/CellMotionProfileControls';
import { getCellMotionPhase } from '../../components/domain/visual/cellMotionCurve';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { Switch } from '../../components/ui/Switch';
import {
  SURFACE_HEIGHT_LAYERS,
  SURFACE_HEIGHT_LAYER_LABELS,
  SURFACE_HEIGHT_RANGE,
} from './surfaceHeightLayers';
import './SurfaceHeightControls.css';

export function SurfaceHeightControls() {
  const surface = useInstrumentStore((state) => state.surfaceType);

  return (
    <div className="surface-height-controls">
      <ControlOverrideNote>
        Heights are in cell widths
        and follow the existing Age and Trails timing.
        {surface === 'smooth' && ' Landscape joins neighboring heights into a continuous surface.'}
      </ControlOverrideNote>
      <div>
        {SURFACE_HEIGHT_LAYERS.map((layer) => (
          <SurfaceHeightProfileControls key={layer} layer={layer} />
        ))}
      </div>
    </div>
  );
}

export function SurfaceHeightProfileControls({ layer }: { layer: CellSizingLayerId }) {
  const profile = useInstrumentStore((state) => state.surfaceHeights[layer]);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const stateCount = useInstrumentStore(selectMaximumActiveRuleStateCount);
  const setProfile = useInstrumentStore((state) => state.setSurfaceHeightProfile);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const refractoryStates = getRefractoryStateCount(stateCount);
  const loop = layer === 'living' ? ageLoop : trailLoop;
  const phase = getCellMotionPhase(layer, {
    ageLength,
    ageLoop,
    refractoryStateCount: refractoryStates,
    trailLength,
    trailLoop,
  });

  return (
    <CellMotionProfileControls
      allowPulse={layer !== 'refractory'}
      label={SURFACE_HEIGHT_LAYER_LABELS[layer]}
      phase={phase}
      profile={{
        mode: profile.mode,
        minimum: profile.minHeight,
        maximum: profile.maxHeight,
      }}
      range={SURFACE_HEIGHT_RANGE}
      onProfileChange={(next) => setProfile(layer, {
        mode: next.mode,
        minHeight: next.minimum,
        maxHeight: next.maximum,
      })}
    >
      {layer === 'refractory' && refractoryStates < 2 && (
        <ControlOverrideNote>
          {refractoryStates === 0
            ? 'C2 has no refractory states. These settings are retained for C3+.'
            : 'C3 has one refractory state, so Grow and Shrink cannot animate.'}
        </ControlOverrideNote>
      )}
      {profile.mode === 'pulse' && layer !== 'refractory' && (
        <>
          <Switch
            checked={loop}
            label={layer === 'living' ? 'Age loop' : 'Trails loop'}
            onChange={layer === 'living' ? setAgeLoop : setTrailLoop}
          />
          {!loop && (
            <ControlOverrideNote>
              Pulse plays once, then holds at the base.
            </ControlOverrideNote>
          )}
        </>
      )}
    </CellMotionProfileControls>
  );
}
