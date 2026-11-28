import { getVolumeMaxNeighborCount } from '../../constants/volumeDefaults';
import { hasFlashingZeroNeighborBirth } from '../../simulation/rules/ruleSafety';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import {
  ZERO_NEIGHBOR_BIRTH_CAUTION,
} from '../components/domain/rules/ruleCautions';
import { RuleCountRow } from '../components/domain/rules/RuleCountRow';

export function VolumeRuleCountControls() {
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const survival = useVolumeInstrumentStore((state) => state.survival);
  const setBirthCounts = useVolumeInstrumentStore(
    (state) => state.setBirthCounts,
  );
  const setSurvivalCounts = useVolumeInstrumentStore(
    (state) => state.setSurvivalCounts,
  );
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);
  const neighborCounts = Array.from(
    { length: maxNeighborCount + 1 },
    (_, count) => count,
  );

  return (
    <>
      <RuleCountRow
        activeCounts={birth}
        caution={{
          ...ZERO_NEIGHBOR_BIRTH_CAUTION,
          active: hasFlashingZeroNeighborBirth(
            { birth, survival },
            maxNeighborCount,
          ),
        }}
        label="Birth"
        neighborCounts={neighborCounts}
        onChangeCounts={setBirthCounts}
      />
      <RuleCountRow
        activeCounts={survival}
        label="Survival"
        neighborCounts={neighborCounts}
        onChangeCounts={setSurvivalCounts}
      />
    </>
  );
}
