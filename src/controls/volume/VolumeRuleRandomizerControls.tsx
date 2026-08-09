import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  RuleRandomizerControlsView,
} from '../components/domain/rules/RuleRandomizerControls';

export function VolumeRuleRandomizerControls() {
  const mode = useVolumeRandomizerStore((state) => state.ruleMode);
  const randomizeRuleForCurrentNeighborhood =
    useVolumeRandomizerStore(
      (state) => state.randomizeRuleForCurrentNeighborhood,
    );
  const setRuleRandomizerMode = useVolumeRandomizerStore(
    (state) => state.setRuleRandomizerMode,
  );

  return (
    <RuleRandomizerControlsView
      ariaLabel="Volume rule randomizer mode"
      mode={mode}
      onModeChange={setRuleRandomizerMode}
      onRandomize={randomizeRuleForCurrentNeighborhood}
    />
  );
}
