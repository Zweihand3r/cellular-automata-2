import {
  AGE_GRADIENT_STYLES,
  TRAIL_GRADIENT_STYLES,
} from '../../constants/visualPresets';
import { REFRACTORY_LAYER_STYLES } from '../../visual/refractoryLayerRandomizer';
import { getVisualCompositionId } from '../../constants/visualCompositions';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { VisualCompositionSelectView } from '../components/domain/visual/VisualCompositionSelectView';
import { VisualFamilyActionRow } from '../components/domain/visual/VisualFamilyActionRow';
import { VisualLayerButtonToggle } from '../components/domain/visual/VisualLayerButtonToggle';
import { VisualLayerToggleGroup } from '../components/domain/visual/VisualLayerToggleGroup';
import { VisualRandomizerButton } from '../components/domain/visual/VisualRandomizerButton';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { MonoVisualControls } from './visual/MonoVisualControls';
import { CompactGradientSummary } from './visual/CompactGradientSummary';
import { CompactPhaseTimingControl } from './visual/CompactPhaseTimingControl';
import { PersistenceVisualControls } from './visual/PersistenceVisualControls';
import { RefractoryStateSummary } from './visual/RefractoryStateSummary';

const HEADER_ACTION_SIZE = 26;

export type VisualSectionProps = {
  onVisualCustomizationOpen: () => void;
};

export function VisualSection({ onVisualCustomizationOpen }: VisualSectionProps) {
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const trailOnset = useInstrumentStore((state) => state.trailOnset);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailGradientStops = useInstrumentStore((state) => state.trailGradientStops);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const refractoryGradientStops = useInstrumentStore(
    (state) => state.refractoryGradientStops,
  );
  const ruleStateCount = useInstrumentStore((state) => state.rule.stateCount);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const applyVisualComposition = useInstrumentStore(
    (state) => state.applyVisualComposition,
  );
  const toggleVisualLayer = useInstrumentStore((state) => state.toggleVisualLayer);
  const setTrailOnset = useInstrumentStore((state) => state.setTrailOnset);
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setTrailLength = useInstrumentStore((state) => state.setTrailLength);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.visual);
  const selectedAgeGradientStyle = useRandomizerStore(
    (state) => state.strategies.ageGradient,
  );
  const selectedRefractoryGradientStyle = useRandomizerStore(
    (state) => state.strategies.refractoryGradient,
  );
  const selectedTrailGradientStyle = useRandomizerStore(
    (state) => state.strategies.trailGradient,
  );
  const selectedVisualFamilyArchetype = useRandomizerStore(
    (state) => state.strategies.visualFamily,
  );
  const randomizeAgeGradient = useRandomizerStore(
    (state) => state.randomizeAgeGradient,
  );
  const randomizeRefractoryGradient = useRandomizerStore(
    (state) => state.randomizeRefractoryGradient,
  );
  const randomizeTrailGradient = useRandomizerStore(
    (state) => state.randomizeTrailGradient,
  );
  const randomizeVisualSection = useRandomizerStore(
    (state) => state.randomizeVisualSection,
  );
  const randomizeVisualFamily = useRandomizerStore(
    (state) => state.randomizeVisualFamily,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const toggleRandomizerLock = useRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const compositionId = getVisualCompositionId(visualLayers);
  const toggleTrailsOnset = () => {
    setTrailOnset(
      trailOnset === 'at-death' ? 'after-refractory' : 'at-death',
    );
  };

  return (
    <CollapsibleSection
      controls={[
        {
          content: (
            <VisualLayerToggleGroup
              size={HEADER_ACTION_SIZE}
              visualLayers={visualLayers}
              onToggle={toggleVisualLayer}
            />
          ),
          id: 'visual-layers',
          visibility: 'collapsed',
        },
      ]}
      sectionId="visual"
      randomize={{
        label: 'Randomize visual',
        onClick: randomizeVisualSection,
      }}
      lock={{
        isLocked: isRandomizerLocked,
        label: 'Visual randomizer',
        onToggle: () => toggleRandomizerLock('visual'),
      }}
      titleContextAction={{
        label: 'Open visual editor',
        onClick: onVisualCustomizationOpen,
      }}
      title="Visual"
    >
      <ControlFieldRow
        label={<ControlLockLabel label="Background" target="backgroundColor" />}
      >
        <ColorPicker
          aria-label="Background color"
          value={backgroundColor}
          onChange={setBackgroundColor}
        />
      </ControlFieldRow>

      <MonoVisualControls />

      <VisualCompositionSelectView
        label={<ControlLockLabel label="Composition" target="composition" />}
        value={compositionId}
        onChange={applyVisualComposition}
      />

      <VisualFamilyActionRow
        value={selectedVisualFamilyArchetype}
        onChange={(value) => setRandomizerStrategy('visualFamily', value)}
        onEditorOpen={onVisualCustomizationOpen}
        onRandomize={randomizeVisualFamily}
      />

      <CompactGradientSummary
        actions={(
          <>
            <VisualRandomizerButton
              layerName="Age"
              options={AGE_GRADIENT_STYLES}
              selectedValue={selectedAgeGradientStyle}
              onRandomize={randomizeAgeGradient}
              onSelect={(value) => setRandomizerStrategy('ageGradient', value)}
            />
            <VisualLayerButtonToggle
              enabled={visualLayers.age}
              layerName="Age"
              onToggle={() => toggleVisualLayer('age')}
            />
          </>
        )}
        detail={(
          <CompactPhaseTimingControl
            length={ageLength}
            loop={ageLoop}
            phaseName="Age"
            onLengthChange={setAgeLength}
            onLoopChange={setAgeLoop}
          />
        )}
        inactive={!visualLayers.age}
        stops={ageGradientStops}
        title="Age"
      />

      <CompactGradientSummary
        actions={(
          <>
            <VisualRandomizerButton
              layerName="Refractory"
              options={REFRACTORY_LAYER_STYLES}
              selectedValue={selectedRefractoryGradientStyle}
              onRandomize={randomizeRefractoryGradient}
              onSelect={(value) => (
                setRandomizerStrategy('refractoryGradient', value)
              )}
            />
            <VisualLayerButtonToggle
              enabled={visualLayers.refractory}
              layerName="Refractory"
              onToggle={() => toggleVisualLayer('refractory')}
            />
          </>
        )}
        detail={<RefractoryStateSummary stateCount={ruleStateCount} />}
        inactive={!visualLayers.refractory}
        stops={refractoryGradientStops}
        title="Refractory"
      />

      <CompactGradientSummary
        actions={(
          <>
            <VisualRandomizerButton
              layerName="Trails"
              options={TRAIL_GRADIENT_STYLES}
              selectedValue={selectedTrailGradientStyle}
              onRandomize={randomizeTrailGradient}
              onSelect={(value) => setRandomizerStrategy('trailGradient', value)}
            />
            <VisualLayerButtonToggle
              enabled={visualLayers.trails}
              layerName="Trails"
              onToggle={() => toggleVisualLayer('trails')}
            />
          </>
        )}
        detail={(
          <CompactPhaseTimingControl
            length={trailLength}
            loop={trailLoop}
            phaseName="Trails"
            trailOnset={trailOnset}
            onLengthChange={setTrailLength}
            onLoopChange={setTrailLoop}
            onTrailOnsetToggle={toggleTrailsOnset}
          />
        )}
        inactive={!visualLayers.trails}
        stops={trailGradientStops}
        title="Trails"
      />

      <PersistenceVisualControls />
    </CollapsibleSection>
  );
}
