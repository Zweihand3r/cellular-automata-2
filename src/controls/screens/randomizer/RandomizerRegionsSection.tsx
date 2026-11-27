import {
  getVisualCompositionId,
  getVisualCompositionRecipe,
} from '../../../constants/visualCompositions';
import {
  getRuleNeighborhoodId,
} from '../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';
import {
  REGION_LAYOUT_LABELS,
} from '../../components/domain/regions/regionLayoutOptions';
import {
  findDisplayedRulePreset,
} from '../../components/domain/rules/ruleControlOptions';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RegionPairingRandomizerControls } from '../../sections/RegionPairingRandomizerControls';

export function RandomizerRegionsSection() {
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const ruleSplit = useInstrumentStore((state) => state.ruleSplit);
  const regionBComposition = useInstrumentStore(
    (state) => state.regionBComposition,
  );
  const neighborhoodId = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const rule = ruleSplit.secondaryRule;
  const displayedPreset = findDisplayedRulePreset(
    rule,
    neighborhoodId,
    ruleSplit.secondaryRulePresetSource,
  );

  return (
    <RandomizerSectionShell
      sectionId="randomizer-regions"
      title="Regions"
    >
      {!ruleSplit.enabled && (
        <ControlOverrideNote>
          Regions are off. These locks apply once they're on.
        </ControlOverrideNote>
      )}
      <RegionPairingRandomizerControls />
      <RandomizerFieldLock
        lockTarget="regionLayout"
        title="Region layout"
        value={REGION_LAYOUT_LABELS[ruleSplit.selector.layout]}
      />
      <RandomizerFieldLock
        lockTarget="regionBRule"
        title="Region B rule"
        value={displayedPreset?.name ?? 'Custom'}
      />
      <RandomizerFieldLock
        lockTarget="regionBComposition"
        title="Region B composition"
        value={regionBComposition.matchesRegionA
          ? 'Same as A'
          : getVisualCompositionRecipe(
              getVisualCompositionId(regionBComposition.visualLayers),
            ).label}
      />
    </RandomizerSectionShell>
  );
}
