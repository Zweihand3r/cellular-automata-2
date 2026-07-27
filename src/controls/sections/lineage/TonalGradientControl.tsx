import { Link2, Shuffle, Unlink2 } from 'lucide-react';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { TONAL_GRADIENT_ARCHETYPES } from '../../../visual/tonalGradientGenerator';
import { Button } from '../../components/ui/Button';
import { InlineIconToggle } from '../../components/ui/InlineIconToggle';
import { Select } from '../../components/ui/Select';
import './TonalGradientControl.css';

const TONAL_GRADIENT_OPTIONS = [
  { label: 'Any', value: 'any' as const },
  ...TONAL_GRADIENT_ARCHETYPES.map(({ id, label }) => ({
    label,
    value: id,
  })),
];

export function TonalGradientControl() {
  const archetype = useRandomizerStore((state) => state.archetypes.tonalGradient);
  const generateLineageTonalGradient = useRandomizerStore(
    (state) => state.generateLineageTonalGradient,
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
  const replacesVisualRandomizer = visualRandomizerOverride === 'lineage-tonal';

  return (
    <div className="lineage-tonal-gradient-control">
      <span className="lineage-tonal-gradient-label">
        <span>Tonal gradient</span>
        <InlineIconToggle
          icon={Unlink2}
          label="Use tonal generator for Visual randomization"
          pressed={replacesVisualRandomizer}
          pressedIcon={Link2}
          pressedLabel="Use default Visual randomizer"
          onToggle={() =>
            setVisualRandomizerOverride(
              replacesVisualRandomizer ? 'none' : 'lineage-tonal',
            )
          }
        />
      </span>
      <div className="lineage-tonal-gradient-actions">
        <Select
          ariaLabel="Tonal gradient archetype"
          className="lineage-tonal-gradient-select"
          options={TONAL_GRADIENT_OPTIONS}
          value={archetype}
          onChange={(nextArchetype) =>
            setRandomizerArchetype('tonalGradient', nextArchetype)
          }
        />
        <Button
          aria-label="Generate tonal gradient"
          title="Generate tonal gradient"
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={generateLineageTonalGradient}
        />
      </div>
    </div>
  );
}
