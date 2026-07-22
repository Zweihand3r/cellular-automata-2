import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import {
  TONAL_GRADIENT_ARCHETYPES,
  type TonalGradientArchetypeId,
} from '../../../visual/tonalGradientGenerator';
import { Button } from '../../components/Button';
import { Select } from '../../components/Select';
import './TonalGradientControl.css';

const TONAL_GRADIENT_OPTIONS = TONAL_GRADIENT_ARCHETYPES.map(({ id, label }) => ({
  label,
  value: id,
}));

export function TonalGradientControl() {
  const [archetype, setArchetype] = useState<TonalGradientArchetypeId>('contrast');
  const generateLineageTonalGradient = useRandomizerStore(
    (state) => state.generateLineageTonalGradient,
  );

  return (
    <div className="lineage-tonal-gradient-control">
      <span>Tonal gradient</span>
      <div className="lineage-tonal-gradient-actions">
        <Select
          ariaLabel="Tonal gradient archetype"
          className="lineage-tonal-gradient-select"
          options={TONAL_GRADIENT_OPTIONS}
          value={archetype}
          onChange={setArchetype}
        />
        <Button
          aria-label="Generate tonal gradient"
          title="Generate tonal gradient"
          icon={<Sparkles size={16} strokeWidth={2.25} />}
          onClick={() => generateLineageTonalGradient(archetype)}
        />
      </div>
    </div>
  );
}
