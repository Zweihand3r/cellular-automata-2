import { Shuffle } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
  type AgeGradientArchetypeId,
  type DecayGradientArchetypeId,
  type LifecycleGradientArchetypeId,
  type ShadingMode,
} from '../../../constants/visualPresets';
import { Button } from '../../components/Button';

export type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;
export type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;
export type LifecycleGradientArchetypeSelection = 'any' | LifecycleGradientArchetypeId;

type RandomizerGradientRowProps = {
  selectedAgeArchetype: AgeGradientArchetypeSelection;
  selectedDecayArchetype: DecayGradientArchetypeSelection;
  selectedLifecycleArchetype: LifecycleGradientArchetypeSelection;
  shadingMode: ShadingMode;
  onAgeArchetypeChange: (archetype: AgeGradientArchetypeSelection) => void;
  onDecayArchetypeChange: (archetype: DecayGradientArchetypeSelection) => void;
  onLifecycleArchetypeChange: (archetype: LifecycleGradientArchetypeSelection) => void;
  onRandomize: () => void;
};

export function RandomizerGradientRow({
  selectedAgeArchetype,
  selectedDecayArchetype,
  selectedLifecycleArchetype,
  shadingMode,
  onAgeArchetypeChange,
  onDecayArchetypeChange,
  onLifecycleArchetypeChange,
  onRandomize,
}: RandomizerGradientRowProps) {
  const isAgeMode = shadingMode === 'age';
  const isDecayMode = shadingMode === 'decay';
  const isLifecycleMode = shadingMode === 'lifecycle';
  const isGradientMode = isAgeMode || isDecayMode || isLifecycleMode;
  const value = isAgeMode
    ? selectedAgeArchetype
    : isDecayMode
      ? selectedDecayArchetype
      : isLifecycleMode
        ? selectedLifecycleArchetype
        : 'none';
  const options = isAgeMode
    ? AGE_GRADIENT_ARCHETYPES
    : isDecayMode
      ? DECAY_GRADIENT_ARCHETYPES
      : isLifecycleMode
        ? LIFECYCLE_GRADIENT_ARCHETYPES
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
              return;
            }

            if (isLifecycleMode) {
              onLifecycleArchetypeChange(
                event.currentTarget.value as LifecycleGradientArchetypeSelection,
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
        <Button
          aria-label="Randomize gradient"
          disabled={!isGradientMode}
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}
