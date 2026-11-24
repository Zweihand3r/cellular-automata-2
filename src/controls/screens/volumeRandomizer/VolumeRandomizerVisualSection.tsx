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
  const state = useVolumeInstrumentStore();
  const randomizer = useVolumeRandomizerStore();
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
        title="Age Loop"
        value={formatLoop(state.ageLoop)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="ageLength"
        title="Age Length"
        value={formatLength(state.ageLength)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="agePalette"
        title="Age Palette"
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
        label="Age Gradient"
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
        label="Refractory Gradient"
        options={REFRACTORY_LAYER_RANDOMIZER_STYLES}
        value={randomizer.strategies.refractoryGradient}
        onChange={(style) => randomizer.setRandomizerStrategy('refractoryGradient', style)}
        onRandomize={randomizer.randomizeRefractoryGradient}
      />
      <RandomizerControlGroupGap />
      <VolumeRandomizerFieldLock
        lockTarget="trailOnset"
        title="Trails Onset"
        value={formatTrailOnset(state.trailOnset)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="trailLoop"
        title="Trails Loop"
        value={formatLoop(state.trailLoop)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="trailLength"
        title="Trails Length"
        value={formatLength(state.trailLength)}
      />
      <VolumeRandomizerFieldLock
        lockTarget="trailPalette"
        title="Trails Palette"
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
        label="Trails Gradient"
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
        title="Cell Sizing"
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
