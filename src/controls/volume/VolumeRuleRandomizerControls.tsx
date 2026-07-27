import {
  VOLUME_RULE_ARCHETYPES,
  type VolumeRuleArchetypeSelection,
} from '../../simulation/volume/rules/volumeRuleRandomizer';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  RuleRandomizerControlsView,
} from '../components/domain/rules/RuleRandomizerControls';

export function VolumeRuleRandomizerControls() {
  const randomizeRuleForCurrentNeighborhood =
    useVolumeRandomizerStore(
      (state) => state.randomizeRuleForCurrentNeighborhood,
    );
  const selectedRuleArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.rule,
  );
  const setRandomizerArchetype = useVolumeRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );

  return (
    <RuleRandomizerControlsView
      ariaLabel="Volume rule randomizer archetype"
      options={VOLUME_RULE_ARCHETYPES}
      value={selectedRuleArchetype}
      onChange={(archetype) =>
        setRandomizerArchetype(
          'rule',
          archetype as VolumeRuleArchetypeSelection,
        )}
      onRandomize={randomizeRuleForCurrentNeighborhood}
    />
  );
}
