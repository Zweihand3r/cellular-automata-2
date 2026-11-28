import { REGION_PAIRING_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';
import type { RegionPairingSelection } from '../../state/randomizer/randomizerStrategyTypes';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { VisualRandomizerControls } from './visual/VisualRandomizerControls';

// Randomizes the board as one Regions pairing (Any, or the one selected),
// switching regions on for good; the summary names the last pairing used.
export function RegionPairingRandomizerControls() {
  const pairing = useRandomizerStore((state) => state.strategies.regionPairing);
  const lastUsedPairing = useRandomizerStore(
    (state) => state.lastUsedRegionPairing,
  );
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
      label="Randomize pairing"
      options={REGION_PAIRING_OPTIONS}
      summary={lastUsedPairing === null
        ? undefined
        : `Last used: ${
          REGION_PAIRING_OPTIONS.find((option) => option.id === lastUsedPairing)
            ?.label ?? lastUsedPairing
        }`}
      value={pairing}
      onChange={(value) => setRandomizerStrategy('regionPairing', value)}
      onRandomize={randomizeRegionPairing}
    />
  );
}
