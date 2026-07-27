import {
  VOLUME_NEIGHBORHOOD_OPTIONS,
} from '../../../constants/volumeDefaults';
import {
  VOLUME_RULE_ARCHETYPES,
} from '../../../simulation/volume/rules/volumeRuleRandomizer';
import {
  useVolumeInstrumentStore,
} from '../../../state/useVolumeInstrumentStore';
import {
  useVolumeRandomizerStore,
} from '../../../state/useVolumeRandomizerStore';
import {
  RandomizerGradientRow,
} from '../../components/domain/randomizer/RandomizerGradientRow';
import {
  RandomizerSectionShell,
} from '../../components/domain/randomizer/RandomizerSectionShell';
import {
  VolumeRandomizerFieldLock,
} from '../../volume/VolumeRandomizerFieldLock';

export function VolumeRandomizerRuleSection() {
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks.rule,
  );
  const selectedRuleArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.rule,
  );
  const randomizeRuleForCurrentNeighborhood =
    useVolumeRandomizerStore(
      (state) => state.randomizeRuleForCurrentNeighborhood,
    );
  const randomizeRuleSection = useVolumeRandomizerStore(
    (state) => state.randomizeRuleSection,
  );
  const setRandomizerArchetype = useVolumeRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const neighborhoodLabel = VOLUME_NEIGHBORHOOD_OPTIONS.find(
    (option) => option.value === neighborhoodId,
  )?.label ?? neighborhoodId;

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel="Randomize volume rule"
      sectionId="volume-randomizer-rule"
      title="Rule"
      onLockToggle={() => toggleRandomizerLock('rule')}
      onRandomize={randomizeRuleSection}
    >
      <VolumeRandomizerFieldLock
        lockTarget="ruleNeighborhood"
        title="Neighborhood"
        value={neighborhoodLabel}
      />
      <RandomizerGradientRow
        ariaLabel="Volume rule randomizer archetype"
        label="Rule Archetype"
        options={VOLUME_RULE_ARCHETYPES}
        value={selectedRuleArchetype}
        onChange={(archetype) =>
          setRandomizerArchetype('rule', archetype)}
        onRandomize={randomizeRuleForCurrentNeighborhood}
      />
    </RandomizerSectionShell>
  );
}
