import { Shuffle } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  type AgeGradientArchetypeId,
  type DecayGradientArchetypeId,
  type ShadingMode,
} from '../../../constants/visualPresets';
import { IconButton } from '../../components/IconButton';

export type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;
export type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;

type RandomizerGradientRowProps = {
  selectedAgeArchetype: AgeGradientArchetypeSelection;
  selectedDecayArchetype: DecayGradientArchetypeSelection;
  shadingMode: ShadingMode;
  onAgeArchetypeChange: (archetype: AgeGradientArchetypeSelection) => void;
  onDecayArchetypeChange: (archetype: DecayGradientArchetypeSelection) => void;
  onRandomize: () => void;
};

export function RandomizerGradientRow({
  selectedAgeArchetype,
  selectedDecayArchetype,
  shadingMode,
  onAgeArchetypeChange,
  onDecayArchetypeChange,
  onRandomize,
}: RandomizerGradientRowProps) {
  const isAgeMode = shadingMode === 'age';
  const isDecayMode = shadingMode === 'decay';
  const isGradientMode = isAgeMode || isDecayMode;
  const value = isAgeMode
    ? selectedAgeArchetype
    : isDecayMode
      ? selectedDecayArchetype
      : 'none';
  const options = isAgeMode
    ? AGE_GRADIENT_ARCHETYPES
    : isDecayMode
      ? DECAY_GRADIENT_ARCHETYPES
      : [];

  return (
    <div className="randomizer-gradient-row">
      <span>Randomize Gradient</span>
      <div className="randomizer-gradient-controls">
        <select
          aria-label="Gradient randomizer archetype"
          className="visual-select randomizer-gradient-select"
          disabled={!isGradientMode}
          value={value}
          onChange={(event) => {
            if (isAgeMode) {
              onAgeArchetypeChange(
                event.currentTarget.value as AgeGradientArchetypeSelection,
              );
              return;
            }

            if (isDecayMode) {
              onDecayArchetypeChange(
                event.currentTarget.value as DecayGradientArchetypeSelection,
              );
            }
          }}
        >
          {!isGradientMode && <option value="none">None</option>}
          {isGradientMode && <option value="any">Any</option>}
          {options.map((archetype) => (
            <option key={archetype.id} value={archetype.id}>
              {archetype.label}
            </option>
          ))}
        </select>
        <IconButton
          disabled={!isGradientMode}
          label="Randomize gradient"
          onClick={onRandomize}
        >
          <Shuffle size={18} strokeWidth={2.25} />
        </IconButton>
      </div>
    </div>
  );
}
