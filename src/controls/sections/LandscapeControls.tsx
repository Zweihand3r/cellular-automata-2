import { RotateCcw } from 'lucide-react';
import {
  LANDSCAPE_CAMERA_PROJECTION_OPTIONS,
  MAX_CELL_HEIGHT,
  MIN_CELL_HEIGHT,
} from '../../constants/landscape';
import { getRefractoryStateCount } from '../../simulation/rules/ruleStateCount';
import { selectMaximumActiveRuleStateCount, useInstrumentStore } from '../../state/useInstrumentStore';
import { CellMotionProfileControls } from '../components/domain/visual/CellMotionProfileControls';
import { CELL_SIZING_SELECT_OPTIONS, REFRACTORY_CELL_SIZING_SELECT_OPTIONS } from '../components/domain/visual/cellSizingMotionOptions';
import { ControlOverrideNote } from '../components/layout/ControlOverrideNote';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { Button } from '../components/ui/Button';
import { Switch } from '../components/ui/Switch';
import { Select } from '../components/ui/select/Select';
import './LandscapeControls.css';

export function LandscapeControls() {
  const landscape = useInstrumentStore((state) => state.landscape);
  const cameraProjection = useInstrumentStore((state) => state.landscapeCameraProjection);
  const setCameraProjection = useInstrumentStore((state) => state.setLandscapeCameraProjection);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const stateCount = useInstrumentStore(selectMaximumActiveRuleStateCount);
  const setMode = useInstrumentStore((state) => state.setLandscapeHeightMode);
  const setMinimum = useInstrumentStore((state) => state.setLandscapeMinHeight);
  const setMaximum = useInstrumentStore((state) => state.setLandscapeMaxHeight);
  const resetCamera = useInstrumentStore((state) => state.resetLandscapeCamera);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const refractoryStates = getRefractoryStateCount(stateCount);

  return (
    <div className="landscape-controls">
      <ControlFieldRow label="Camera">
        <Select
          ariaLabel="Landscape camera projection"
          options={LANDSCAPE_CAMERA_PROJECTION_OPTIONS}
          value={cameraProjection}
          onChange={setCameraProjection}
        />
      </ControlFieldRow>
      <Button icon={<RotateCcw size={16} />} onClick={resetCamera}>Reset camera</Button>
      <ControlOverrideNote>
        Drag to orbit, scroll to zoom, and right-drag to pan. Heights are in cell widths
        and follow the existing Age and Trails timing. Cell sizing controls the footprint.
      </ControlOverrideNote>
      <div>
        {(['living', 'refractory', 'trails'] as const).map((layer) => {
          const profile = landscape[layer];
          const label = layer === 'living' ? 'Living cells' : layer === 'refractory' ? 'Refractory' : 'Trails';
          return (
            <CellMotionProfileControls
              key={layer}
              label={label}
              mode={profile.mode}
              modeOptions={layer === 'refractory' ? REFRACTORY_CELL_SIZING_SELECT_OPTIONS : CELL_SIZING_SELECT_OPTIONS}
              minimum={profile.minHeight}
              maximum={profile.maxHeight}
              range={{
                min: MIN_CELL_HEIGHT,
                max: MAX_CELL_HEIGHT,
                step: 0.25,
                suffix: ' cells',
                label: 'height',
                fixedLabel: 'Height',
              }}
              onModeChange={(mode) => setMode(layer, mode)}
              onMinimumChange={(value) => setMinimum(layer, value)}
              onMaximumChange={(value) => setMaximum(layer, value)}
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
                    checked={layer === 'living' ? ageLoop : trailLoop}
                    label={layer === 'living' ? 'Age loop' : 'Trails loop'}
                    onChange={layer === 'living' ? setAgeLoop : setTrailLoop}
                  />
                  <ControlOverrideNote>
                    Pulse follows this shared lifecycle loop. Without looping, it settles at minimum height.
                  </ControlOverrideNote>
                </>
              )}
            </CellMotionProfileControls>
          );
        })}
      </div>
    </div>
  );
}
