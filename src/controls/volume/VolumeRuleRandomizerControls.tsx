import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  RuleRandomizerControlsView,
} from '../components/domain/rules/RuleRandomizerControls';

export function VolumeRuleRandomizerControls() {
  const mode = useVolumeRandomizerStore(
    (state) => state.strategies.rule,
  );
  const randomizeRuleForCurrentNeighborhood =
    useVolumeRandomizerStore(
      (state) => state.randomizeRuleForCurrentNeighborhood,
    );
  const setRandomizerStrategy = useVolumeRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );

  return (
    <RuleRandomizerControlsView
      ariaLabel="Volume rule randomizer mode"
      mode={mode}
      onModeChange={(nextMode) =>
        setRandomizerStrategy('rule', nextMode)}
      onRandomize={randomizeRuleForCurrentNeighborhood}
    />
  );
}
