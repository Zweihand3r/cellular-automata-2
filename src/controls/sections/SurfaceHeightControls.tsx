import {
  MAX_CELL_HEIGHT,
  MIN_CELL_HEIGHT,
} from '../../constants/surface';
import { getRefractoryStateCount } from '../../simulation/rules/ruleStateCount';
import { selectMaximumActiveRuleStateCount, useInstrumentStore } from '../../state/useInstrumentStore';
import { CellMotionProfileControls } from '../components/domain/visual/CellMotionProfileControls';
import {
  getCellMotionPhase,
  type CellMotionRange,
} from '../components/domain/visual/cellMotionCurve';
import { ControlOverrideNote } from '../components/layout/ControlOverrideNote';
import { Switch } from '../components/ui/Switch';
import './SurfaceHeightControls.css';

const HEIGHT_RANGE: CellMotionRange = {
  min: MIN_CELL_HEIGHT,
  max: MAX_CELL_HEIGHT,
  step: 0.25,
  suffix: ' cells',
  label: 'height',
  kind: 'height',
};

export function SurfaceHeightControls() {
  const surfaceHeights = useInstrumentStore((state) => state.surfaceHeights);
  const surface = useInstrumentStore((state) => state.sceneForm === 'planet'
    ? state.planetSurfaceType : state.surfaceType);
  const planet = useInstrumentStore((state) => state.sceneForm === 'planet');
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const stateCount = useInstrumentStore(selectMaximumActiveRuleStateCount);
  const setProfile = useInstrumentStore((state) => state.setSurfaceHeightProfile);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const refractoryStates = getRefractoryStateCount(stateCount);
  const phaseOptions = {
    ageLength,
    ageLoop,
    refractoryStateCount: refractoryStates,
    trailLength,
    trailLoop,
  };

  return (
    <div className="surface-height-controls">
      <ControlOverrideNote>
        Heights are in {planet ? 'latitude cell widths' : 'cell widths'}
        and follow the existing Age and Trails timing.
        {surface === 'columns'
          ? ' Cityscape uses fixed, full-cell footprints.'
          : ' Landscape joins neighboring heights into a continuous surface.'}
      </ControlOverrideNote>
      <div>
        {(['living', 'refractory', 'trails'] as const).map((layer) => {
          const profile = surfaceHeights[layer];
          const label = layer === 'living' ? 'Living cells' : layer === 'refractory' ? 'Refractory' : 'Trails';
          const loop = layer === 'living' ? ageLoop : trailLoop;
          return (
            <CellMotionProfileControls
              key={layer}
              allowPulse={layer !== 'refractory'}
              label={label}
              phase={getCellMotionPhase(layer, phaseOptions)}
              profile={{
                mode: profile.mode,
                minimum: profile.minHeight,
                maximum: profile.maxHeight,
              }}
              range={HEIGHT_RANGE}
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
        })}
      </div>
    </div>
  );
}
