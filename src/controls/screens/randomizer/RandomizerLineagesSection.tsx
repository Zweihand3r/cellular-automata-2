import { GitBranch } from 'lucide-react';
import {
  selectHasMultipleLineages,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { TONAL_GRADIENT_ARCHETYPES } from '../../../visual/tonalGradientGenerator';
import { Checkbox } from '../../components/Checkbox';
import { CollapsibleSection } from '../../components/CollapsibleSection';
import { RandomizerGradientRow } from './RandomizerGradientRow';

export function RandomizerLineagesSection() {
  const lineageFeaturesAvailable = useInstrumentStore(
    selectHasMultipleLineages,
  );
  const generateLineageTonalGradient = useRandomizerStore(
    (state) => state.generateLineageTonalGradient,
  );
  const selectedTonalArchetype = useRandomizerStore(
    (state) => state.archetypes.tonalGradient,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const setVisualRandomizerOverride = useRandomizerStore(
    (state) => state.setVisualRandomizerOverride,
  );
  const visualRandomizerOverride = useRandomizerStore(
    (state) => state.visualRandomizerOverride,
  );

  return (
    <CollapsibleSection
      className="randomizer-target-section"
      icon={GitBranch}
      sectionId="randomizer-lineages"
      title="Lineages"
    >
      <Checkbox
        checked={
          lineageFeaturesAvailable &&
          visualRandomizerOverride === 'lineage-tonal'
        }
        disabled={!lineageFeaturesAvailable}
        label="Use tonal visual randomizer"
        onChange={(enabled) =>
          setVisualRandomizerOverride(enabled ? 'lineage-tonal' : 'none')}
      />
      <RandomizerGradientRow
        ariaLabel="Tonal gradient randomizer archetype"
        disabled={!lineageFeaturesAvailable}
        label="Tonal Gradient"
        options={TONAL_GRADIENT_ARCHETYPES}
        value={selectedTonalArchetype}
        onChange={(archetype) =>
          setRandomizerArchetype('tonalGradient', archetype)}
        onRandomize={generateLineageTonalGradient}
      />
    </CollapsibleSection>
  );
}
