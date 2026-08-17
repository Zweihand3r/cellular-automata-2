import { VOLUME_NEIGHBORHOOD_OPTIONS } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { Select } from '../components/ui/select/Select';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';

export function VolumeRuleNeighborhoodSelect() {
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const setNeighborhoodId = useVolumeInstrumentStore(
    (state) => state.setNeighborhoodId,
  );

  return (
    <ControlFieldRow
      label={(
        <VolumeControlLockLabel
          label="Neighborhood"
          target="ruleNeighborhood"
        />
      )}
    >
      <Select
        ariaLabel="Volume rule neighborhood"
        options={VOLUME_NEIGHBORHOOD_OPTIONS}
        value={neighborhoodId}
        onChange={setNeighborhoodId}
      />
    </ControlFieldRow>
  );
}
