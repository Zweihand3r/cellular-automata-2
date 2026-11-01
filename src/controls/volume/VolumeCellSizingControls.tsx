import { getVolumeRefractoryStateCount } from '../../simulation/volume/rules/volumeRule';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { CellSizingProfiles } from '../sections/visual/CellSizingProfiles';
import './VolumeCellSizingControls.css';

export function VolumeCellSizingControls() {
  const ageLength = useVolumeInstrumentStore((state) => state.ageLength);
  const ageLoop = useVolumeInstrumentStore((state) => state.ageLoop);
  const cellSizing = useVolumeInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useVolumeInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const stateCount = useVolumeInstrumentStore(
    (state) => state.stateCount,
  );
  const trailLength = useVolumeInstrumentStore((state) => state.trailLength);
  const trailLoop = useVolumeInstrumentStore((state) => state.trailLoop);
  const setAgeLoop = useVolumeInstrumentStore((state) => state.setAgeLoop);
  const setCellSizingProfile = useVolumeInstrumentStore(
    (state) => state.setCellSizingProfile,
  );
  const setTrailLoop = useVolumeInstrumentStore(
    (state) => state.setTrailLoop,
  );

  return (
    <div className="cell-sizing-controls volume-cell-sizing-controls">
      <CellSizingProfiles
        ageLength={ageLength}
        ageLoop={ageLoop}
        cellSizing={cellSizing}
        enabled={cellSizingEnabled}
        refractoryStateCount={getVolumeRefractoryStateCount(stateCount)}
        trailLength={trailLength}
        trailLoop={trailLoop}
        onAgeLoopChange={setAgeLoop}
        onProfileChange={setCellSizingProfile}
        onTrailLoopChange={setTrailLoop}
      />
    </div>
  );
}
