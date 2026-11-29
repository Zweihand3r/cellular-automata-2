import { useShallow } from 'zustand/react/shallow';
import { getVisualCompositionId, getVisualCompositionRecipe } from '../../../constants/visualCompositions';
import type { TrailOnset } from '../../../constants/visualLayers';
import { VISUAL_FAMILY_STRATEGIES } from '../../../constants/visualPresets';
import { useVolumeInstrumentStore } from '../../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../../state/useVolumeRandomizerStore';
import { useVolumeSectionRollLabel } from '../../volume/useVolumeSectionRollLabel';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../../visual/visualLayerRandomizerContract';
import { RandomizerControlGroupGap } from '../../components/domain/randomizer/RandomizerControlGroupGap';
import { RandomizerGradientRow } from '../../components/domain/randomizer/RandomizerGradientRow';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';
import { PaletteSwatchStrip } from '../../components/domain/visual/PaletteSwatches';
import {
  formatLayerGradientRoll,
  formatLayerPaletteSwatches,
  formatVisualGenerationContext,
} from '../../components/domain/visual/visualRandomizerPresentation';
import { formatSizingModes } from '../../components/domain/randomizer/sizingModeSummary';
import { VolumeRandomizerFieldLock } from '../../volume/VolumeRandomizerFieldLock';

export function VolumeRandomizerVisualSection() {
  // Only the fields used here, so unrelated Volume edits skip this subtree.
  const state = useVolumeInstrumentStore(useShallow((store) => ({
    ageGradientStops: store.ageGradientStops,
    ageLength: store.ageLength,
    ageLoop: store.ageLoop,
    backgroundColor: store.backgroundColor,
    cellSizing: store.cellSizing,
    cellSizingEnabled: store.cellSizingEnabled,
    trailGradientStops: store.trailGradientStops,
    trailLength: store.trailLength,
    trailLoop: store.trailLoop,
    trailOnset: store.trailOnset,
    visualLayers: store.visualLayers,
  })));
  const randomizer = useVolumeRandomizerStore(useShallow((store) => ({
    layerGradientRolls: store.layerGradientRolls,
    locks: store.locks,
    randomizeAgeGradient: store.randomizeAgeGradient,
    randomizeRefractoryGradient: store.randomizeRefractoryGradient,
    randomizeTrailGradient: store.randomizeTrailGradient,
    randomizeVisualFamily: store.randomizeVisualFamily,
    randomizeVisualSectionInFocus: store.randomizeVisualSectionInFocus,
    setRandomizerStrategy: store.setRandomizerStrategy,
    strategies: store.strategies,
    toggleRandomizerLock: store.toggleRandomizerLock,
    visualGenerationContext: store.visualGenerationContext,
  })));
  const randomizeLabel = useVolumeSectionRollLabel('Randomize visual', true);
  const composition = getVisualCompositionRecipe(
    getVisualCompositionId(state.visualLayers),
  );

  return (
    <RandomizerSectionShell
      isLocked={randomizer.locks.visual}
      randomizeLabel={randomizeLabel}
      sectionId="volume-randomizer-visual"
      title="Visual"
      onLockToggle={() => randomizer.toggleRandomizerLock('visual')}
      onRandomize={randomizer.randomizeVisualSectionInFocus}
    >
      <VolumeRandomizerFieldLock
        lockTarget="backgroundColor"
        title="Background"
        value={state.backgroundColor.toUpperCase()}
      />
      <VolumeRandomizerFieldLock
        lockTarget="composition"
        title="Composition"
        value={composition.label}
      />
      <RandomizerGradientRow
        ariaLabel="Recipe randomizer"
        label="Recipe"
        options={VISUAL_FAMILY_STRATEGIES}
        summary={formatVisualGenerationContext(
          randomizer.visualGenerationContext.familyStrategy,
          randomizer.visualGenerationContext.preset,
          { age: state.ageGradientStops, trails: state.trailGradientStops },
        )}
        value={randomizer.strategies.visualFamily}
        onChange={(strategy) => randomizer.setRandomizerStrategy('visualFamily', strategy)}
        onRandomize={randomizer.randomizeVisualFamily}
      />
      <RandomizerControlGroupGap />
      <VolumeRandomizerFieldLock
        lockTarget="ageLoop"
        title="Age loop"
        value={formatLoop(state.ageLoop)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="ageLength"
        title="Age length"
        value={formatLength(state.ageLength)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="agePalette"
        title="Age palette"
        value={(
          <PaletteSwatchStrip
            layerName="Age"
            swatches={formatLayerPaletteSwatches(
              randomizer.visualGenerationContext.palette.age,
              state.ageGradientStops,
            )}
          />
        )}
      />
      <RandomizerGradientRow
        ariaLabel="Age randomizer style"
        label="Age gradient"
        options={AGE_LAYER_RANDOMIZER_STYLES}
        summary={formatLayerGradientRoll(
          randomizer.layerGradientRolls.age,
          state.ageGradientStops,
        )}
        value={randomizer.strategies.ageGradient}
        onChange={(style) => randomizer.setRandomizerStrategy('ageGradient', style)}
        onRandomize={randomizer.randomizeAgeGradient}
      />
      <RandomizerControlGroupGap />
      <RandomizerGradientRow
        ariaLabel="Refractory randomizer style"
        label="Refractory gradient"
        options={REFRACTORY_LAYER_RANDOMIZER_STYLES}
        value={randomizer.strategies.refractoryGradient}
        onChange={(style) => randomizer.setRandomizerStrategy('refractoryGradient', style)}
        onRandomize={randomizer.randomizeRefractoryGradient}
      />
      <RandomizerControlGroupGap />
      <VolumeRandomizerFieldLock
        lockTarget="trailOnset"
        title="Trails onset"
        value={formatTrailOnset(state.trailOnset)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="trailLoop"
        title="Trails loop"
        value={formatLoop(state.trailLoop)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="trailLength"
        title="Trails length"
        value={formatLength(state.trailLength)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="trailPalette"
        title="Trails palette"
        value={(
          <PaletteSwatchStrip
            layerName="Trails"
            swatches={formatLayerPaletteSwatches(
              randomizer.visualGenerationContext.palette.trails,
              state.trailGradientStops,
            )}
          />
        )}
      />
      <RandomizerGradientRow
        ariaLabel="Trails randomizer style"
        label="Trails gradient"
        options={TRAIL_LAYER_RANDOMIZER_STYLES}
        summary={formatLayerGradientRoll(
          randomizer.layerGradientRolls.trails,
          state.trailGradientStops,
        )}
        value={randomizer.strategies.trailGradient}
        onChange={(style) => randomizer.setRandomizerStrategy('trailGradient', style)}
        onRandomize={randomizer.randomizeTrailGradient}
      />
      <RandomizerControlGroupGap />
      <VolumeRandomizerFieldLock
        detail={state.cellSizingEnabled
          ? 'Follows the gradients'
          : 'Off · follows the gradients while on'}
        lockTarget="cellSizing"
        title="Cell sizing"
        value={state.cellSizingEnabled ? formatSizingModes(state.cellSizing) : 'Off'}
      />
    </RandomizerSectionShell>
  );
}

function formatLoop(loop: boolean) {
  return loop ? 'Loop' : 'Hold';
}

function formatLength(length: number) {
  return `${length} steps`;
}

function formatTrailOnset(onset: TrailOnset) {
  return onset === 'at-death' ? 'At death' : 'After refractory';
}
