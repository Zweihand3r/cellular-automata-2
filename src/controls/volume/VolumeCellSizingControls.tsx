import { getVolumeRefractoryStateCount } from '../../simulation/volume/rules/volumeRule';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { CellSizingProfiles } from '../sections/visual/CellSizingProfiles';
import './VolumeCellSizingControls.css';

export function VolumeCellSizingControls() {
  const ageLoop = useVolumeInstrumentStore((state) => state.ageLoop);
  const cellSizing = useVolumeInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useVolumeInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const stateCount = useVolumeInstrumentStore(
    (state) => state.stateCount,
  );
  const trailLoop = useVolumeInstrumentStore((state) => state.trailLoop);
  const setAgeLoop = useVolumeInstrumentStore((state) => state.setAgeLoop);
  const setCellSizingMaxFill = useVolumeInstrumentStore(
    (state) => state.setCellSizingMaxFill,
  );
  const setCellSizingMinFill = useVolumeInstrumentStore(
    (state) => state.setCellSizingMinFill,
  );
  const setCellSizingMode = useVolumeInstrumentStore(
    (state) => state.setCellSizingMode,
  );
  const setTrailLoop = useVolumeInstrumentStore(
    (state) => state.setTrailLoop,
  );

  return (
    <div className="cell-sizing-controls volume-cell-sizing-controls">
      <CellSizingProfiles
        ageLoop={ageLoop}
        cellSizing={cellSizing}
        enabled={cellSizingEnabled}
        refractoryStateCount={getVolumeRefractoryStateCount(stateCount)}
        trailLoop={trailLoop}
        onAgeLoopChange={setAgeLoop}
        onMaxFillChange={setCellSizingMaxFill}
        onMinFillChange={setCellSizingMinFill}
        onModeChange={setCellSizingMode}
        onTrailLoopChange={setTrailLoop}
      />
    </div>
  );
}
