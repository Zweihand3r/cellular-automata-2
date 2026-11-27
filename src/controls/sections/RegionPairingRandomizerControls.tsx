import { REGION_PAIRING_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';
import type { RegionPairingSelection } from '../../state/randomizer/randomizerStrategyTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { VisualRandomizerControls } from './visual/VisualRandomizerControls';

// Rolls the board as one Regions pairing (Any, or the one selected). It needs
// regions you switched on; temporary regions belong to the roll that ran them.
export function RegionPairingRandomizerControls() {
  const regionsSwitchedOn = useInstrumentStore(
    (state) => state.ruleSplit.enabled && !state.ruleSplitTemporarilyEnabled,
  );
  const pairing = useRandomizerStore((state) => state.strategies.regionPairing);
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const randomizeRegionPairing = useRandomizerStore(
    (state) => state.randomizeRegionPairing,
  );

  return (
    <VisualRandomizerControls<RegionPairingSelection>
      ariaLabel="Region pairing"
      buttonLabel="Randomize region pairing"
      disabled={!regionsSwitchedOn}
      label="Pairing"
      options={REGION_PAIRING_OPTIONS}
      summary={regionsSwitchedOn ? undefined : 'Turn regions on to roll'}
      value={pairing}
      onChange={(value) => setRandomizerStrategy('regionPairing', value)}
      onRandomize={randomizeRegionPairing}
    />
  );
}
