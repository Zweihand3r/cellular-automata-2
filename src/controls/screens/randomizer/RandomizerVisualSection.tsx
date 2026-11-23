import {
  VISUAL_FAMILY_STRATEGIES,
} from '../../../constants/visualPresets';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../../visual/visualLayerRandomizerContract';
import {
  getVisualCompositionId,
  getVisualCompositionRecipe,
} from '../../../constants/visualCompositions';
import type { TrailOnset } from '../../../constants/visualLayers';
import {
  selectIndexedLineageControlsAvailable,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { RandomizerControlGroupGap } from '../../components/domain/randomizer/RandomizerControlGroupGap';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RandomizerGradientRow } from '../../components/domain/randomizer/RandomizerGradientRow';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';
import { useSectionRollLabel } from '../../components/domain/randomizer/useSectionRollLabel';
import { VisualLayerColorLinkToggle } from '../../components/domain/visual/VisualLayerColorLinkToggle';
import {
  formatLayerGradientRoll,
  formatVisualGenerationContext,
} from '../../components/domain/visual/visualRandomizerPresentation';
import { formatSizingModes } from '../../components/domain/randomizer/sizingModeSummary';

export function RandomizerVisualSection() {
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const trailGradientStops = useInstrumentStore(
    (state) => state.trailGradientStops,
  );
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const trailOnset = useInstrumentStore((state) => state.trailOnset);
  const cellSizing = useInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useInstrumentStore((state) => state.cellSizingEnabled);
  const surfaceHeights = useInstrumentStore((state) => state.surfaceHeights);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const composition = getVisualCompositionRecipe(
    getVisualCompositionId(visualLayers),
  );
  const lineageFeaturesAvailable = useInstrumentStore(
    selectIndexedLineageControlsAvailable,
  );
  const isLocked = useRandomizerStore((state) => state.locks.visual);
  const layerGradientRolls = useRandomizerStore(
    (state) => state.layerGradientRolls,
  );
  const selectedAgeGradientStyle = useRandomizerStore(
    (state) => state.strategies.ageGradient,
  );
  const selectedRefractoryGradientStyle = useRandomizerStore(
    (state) => state.strategies.refractoryGradient,
  );
  const selectedTrailGradientStyle = useRandomizerStore(
    (state) => state.strategies.trailGradient,
  );
  const selectedVisualFamilyStrategy = useRandomizerStore(
    (state) => state.strategies.visualFamily,
  );
  const visualGenerationFamilyStrategy = useRandomizerStore(
    (state) => state.visualGenerationContext.familyStrategy,
  );
  const visualRandomizerOverride = useRandomizerStore(
    (state) => state.visualRandomizerOverride,
  );
  const randomizeVisualSectionInFocus = useRandomizerStore(
    (state) => state.randomizeVisualSectionInFocus,
  );
  const randomizeLabel = useSectionRollLabel('Randomize visual', true);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeRefractoryGradient = useRandomizerStore(
    (state) => state.randomizeRefractoryGradient,
  );
  const visualLayerColorLinks = useRandomizerStore(
    (state) => state.visualLayerColorLinks,
  );
  const randomizeTrailGradient = useRandomizerStore((state) => state.randomizeTrailGradient);
  const randomizeVisualFamily = useRandomizerStore(
    (state) => state.randomizeVisualFamily,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const setVisualLayerColorLinked = useRandomizerStore(
    (state) => state.setVisualLayerColorLinked,
  );
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel={randomizeLabel}
      sectionId="randomizer-visual"
      title="Visual"
      onLockToggle={() => toggleRandomizerLock('visual')}
      onRandomize={randomizeVisualSectionInFocus}
    >
      {lineageFeaturesAvailable &&
      visualRandomizerOverride === 'lineage-tonal' ? (
        <ControlOverrideNote>
          Visual randomization is currently driven by the Lineages tonal generator.
        </ControlOverrideNote>
      ) : null}
      <RandomizerFieldLock
        lockTarget="backgroundColor"
        title="Background"
        value={backgroundColor.toUpperCase()}
      />
      <RandomizerFieldLock
        lockTarget="composition"
        title="Composition"
        value={composition.label}
      />
      <RandomizerGradientRow
        ariaLabel="Visual randomizer style"
        label="Visual Style"
        options={VISUAL_FAMILY_STRATEGIES}
        summary={formatVisualGenerationContext(
          visualGenerationFamilyStrategy,
        )}
        value={selectedVisualFamilyStrategy}
        onChange={(strategy) => (
          setRandomizerStrategy('visualFamily', strategy)
        )}
        onRandomize={randomizeVisualFamily}
      />
      <RandomizerControlGroupGap />
      <RandomizerFieldLock
        lockTarget="ageLoop"
        title="Age Loop"
        value={formatLoop(ageLoop)}
      />
      <RandomizerFieldLock
        lockTarget="ageLength"
        title="Age Length"
        value={formatLength(ageLength)}
      />
      <RandomizerGradientRow
        ariaLabel="Age randomizer style"
        label="Age Gradient"
        labelAccessory={(
          <VisualLayerColorLinkToggle
            linked={visualLayerColorLinks.age}
            layerName="Age"
            onChange={(linked) => (
              setVisualLayerColorLinked('age', linked)
            )}
          />
        )}
        options={AGE_LAYER_RANDOMIZER_STYLES}
        summary={formatLayerGradientRoll(
          layerGradientRolls.age,
          ageGradientStops,
        )}
        value={selectedAgeGradientStyle}
        onChange={(style) => setRandomizerStrategy('ageGradient', style)}
        onRandomize={randomizeAgeGradient}
      />
      <RandomizerControlGroupGap />
      <RandomizerGradientRow
        ariaLabel="Refractory randomizer style"
        label="Refractory Gradient"
        labelAccessory={(
          <VisualLayerColorLinkToggle
            linked={visualLayerColorLinks.refractory}
            layerName="Refractory"
            onChange={(linked) => (
              setVisualLayerColorLinked('refractory', linked)
            )}
          />
        )}
        options={REFRACTORY_LAYER_RANDOMIZER_STYLES}
        value={selectedRefractoryGradientStyle}
        onChange={(style) => (
          setRandomizerStrategy('refractoryGradient', style)
        )}
        onRandomize={randomizeRefractoryGradient}
      />
      <RandomizerControlGroupGap />
      <RandomizerFieldLock
        lockTarget="trailOnset"
        title="Trails Onset"
        value={formatTrailOnset(trailOnset)}
      />
      <RandomizerFieldLock
        lockTarget="trailLoop"
        title="Trails Loop"
        value={formatLoop(trailLoop)}
      />
      <RandomizerFieldLock
        lockTarget="trailLength"
        title="Trails Length"
        value={formatLength(trailLength)}
      />
      <RandomizerGradientRow
        ariaLabel="Trails randomizer style"
        label="Trails Gradient"
        labelAccessory={(
          <VisualLayerColorLinkToggle
            linked={visualLayerColorLinks.trails}
            layerName="Trails"
            onChange={(linked) => (
              setVisualLayerColorLinked('trails', linked)
            )}
          />
        )}
        options={TRAIL_LAYER_RANDOMIZER_STYLES}
        summary={formatLayerGradientRoll(
          layerGradientRolls.trails,
          trailGradientStops,
        )}
        value={selectedTrailGradientStyle}
        onChange={(style) => setRandomizerStrategy('trailGradient', style)}
        onRandomize={randomizeTrailGradient}
      />
      <RandomizerControlGroupGap />
      <RandomizerFieldLock
        detail={cellSizingEnabled
          ? 'Follows the gradients'
          : 'Off · follows the gradients while on'}
        lockTarget="cellSizing"
        title="Cell Sizing"
        value={cellSizingEnabled ? formatSizingModes(cellSizing) : 'Off'}
      />
      <RandomizerFieldLock
        detail="2.5D · follows the gradients"
        lockTarget="surfaceHeights"
        title="Heights"
        value={formatSizingModes(surfaceHeights)}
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
