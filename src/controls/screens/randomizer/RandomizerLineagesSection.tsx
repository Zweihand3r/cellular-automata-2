import {
  selectIndexedLineageControlsAvailable,
  selectLineageMode,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { TONAL_GRADIENT_ARCHETYPES } from '../../../visual/tonalGradientGenerator';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { Switch } from '../../components/ui/Switch';
import { RandomizerGradientRow } from '../../components/domain/randomizer/RandomizerGradientRow';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';

export function RandomizerLineagesSection() {
  const lineageFeaturesAvailable = useInstrumentStore(
    selectIndexedLineageControlsAvailable,
  );
  const lineageMode = useInstrumentStore(selectLineageMode);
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
    <RandomizerSectionShell
      sectionId="randomizer-lineages"
      title="Lineages"
    >
      {lineageMode === 'hue-saturation' && (
        <ControlOverrideNote>
          Managed by the currently applied Image → Hue seed.
        </ControlOverrideNote>
      )}
      <Switch
        checked={visualRandomizerOverride === 'lineage-tonal'}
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
    </RandomizerSectionShell>
  );
}
