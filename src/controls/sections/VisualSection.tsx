import { EyeOff } from 'lucide-react';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../visual/visualLayerRandomizerContract';
import { getVisualCompositionId } from '../../constants/visualCompositions';
import {
  selectMaximumActiveRuleStateCount,
  useInstrumentStore,
} from '../../state/useInstrumentStore';
import { applyVisualPreset } from '../../state/applyVisualPreset';
import { selectNoCellColorsVisible } from '../../state/instrument/selectors';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { VisualCompositionSelectView } from '../components/domain/visual/VisualCompositionSelectView';
import { VisualFamilyActionRow } from '../components/domain/visual/VisualFamilyActionRow';
import { VisualLayerButtonToggle } from '../components/domain/visual/VisualLayerButtonToggle';
import { VisualLayerToggleGroup } from '../components/domain/visual/VisualLayerToggleGroup';
import { NoVisibleCellColorsNotice } from '../components/domain/visual/NoVisibleCellColorsNotice';
import {
  VisualPresetMenu,
  VisualPresetToolbarMenu,
} from '../components/domain/visual/VisualPresetMenu';
import { VisualRandomizerButton } from '../components/domain/visual/VisualRandomizerButton';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlOverrideNote } from '../components/layout/ControlOverrideNote';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { StatusIcon } from '../components/ui/StatusIcon';
import { MonoVisualControls } from './visual/MonoVisualControls';
import { CompactGradientSummary } from './visual/CompactGradientSummary';
import { CompactCellSizingSummary } from './visual/CompactCellSizingSummary';
import { CompactPhaseTimingControl } from './visual/CompactPhaseTimingControl';
import { RefractoryStateSummary } from './visual/RefractoryStateSummary';
import { StateTextureVisualSection } from './visual/StateTextureVisualSection';

const HEADER_ACTION_SIZE = 26;

export type VisualSectionProps = {
  onVisualCustomizationOpen: () => void;
};

export function VisualSection({ onVisualCustomizationOpen }: VisualSectionProps) {
  const visualOutputMode = useInstrumentStore((state) => state.visualOutputMode);

  return visualOutputMode === 'state-texture'
    ? (
        <StateTextureVisualSection
          onVisualCustomizationOpen={onVisualCustomizationOpen}
        />
      )
    : (
        <ComposedVisualSection
          onVisualCustomizationOpen={onVisualCustomizationOpen}
        />
      );
}

function ComposedVisualSection({
  onVisualCustomizationOpen,
}: VisualSectionProps) {
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const clayActive = useInstrumentStore((state) => state.displayMode === 'spatial' && state.sceneForm === 'plane' && state.sceneClayEnabled);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const noCellColorsVisible = useInstrumentStore(selectNoCellColorsVisible);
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
  const ruleStateCount = useInstrumentStore(selectMaximumActiveRuleStateCount);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const setMonoColorEnabled = useInstrumentStore(
    (state) => state.setMonoColorEnabled,
  );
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
  const selectedVisualFamilyStrategy = useRandomizerStore(
    (state) => state.strategies.visualFamily,
  );
  const visualLayerColorLinks = useRandomizerStore(
    (state) => state.visualLayerColorLinks,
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
  const setVisualLayerColorLinked = useRandomizerStore(
    (state) => state.setVisualLayerColorLinked,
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
      collapsedTitleAccessory={noCellColorsVisible ? (
        <StatusIcon
          icon={EyeOff}
          label="No cell colors are visible. Enable Alive color or a visual layer."
        />
      ) : undefined}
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
        {
          content: (
            <VisualPresetToolbarMenu
              size={HEADER_ACTION_SIZE}
              onSelectPreset={applyVisualPreset}
            />
          ),
          id: 'visual-presets',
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
      {clayActive && (
        <ControlOverrideNote>
          Clay is displaying neutral colors. Choose another Color option in Scene to see palette edits.
        </ControlOverrideNote>
      )}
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

      {noCellColorsVisible && (
        <NoVisibleCellColorsNotice
          onShowAlive={() => setMonoColorEnabled(true)}
        />
      )}

      <VisualFamilyActionRow
        value={selectedVisualFamilyStrategy}
        onChange={(value) => setRandomizerStrategy('visualFamily', value)}
        onEditorOpen={onVisualCustomizationOpen}
        onRandomize={randomizeVisualFamily}
        presetMenu={<VisualPresetMenu onSelectPreset={applyVisualPreset} />}
      />

      <CompactGradientSummary
        actions={(
          <>
            <VisualRandomizerButton
              layerName="Age"
              options={AGE_LAYER_RANDOMIZER_STYLES}
              selectedValue={selectedAgeGradientStyle}
              useVisualColors={visualLayerColorLinks.age}
              onRandomize={randomizeAgeGradient}
              onUseVisualColorsChange={(linked) => (
                setVisualLayerColorLinked('age', linked)
              )}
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
              options={REFRACTORY_LAYER_RANDOMIZER_STYLES}
              selectedValue={selectedRefractoryGradientStyle}
              useVisualColors={visualLayerColorLinks.refractory}
              onRandomize={randomizeRefractoryGradient}
              onUseVisualColorsChange={(linked) => (
                setVisualLayerColorLinked('refractory', linked)
              )}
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
              options={TRAIL_LAYER_RANDOMIZER_STYLES}
              selectedValue={selectedTrailGradientStyle}
              useVisualColors={visualLayerColorLinks.trails}
              onRandomize={randomizeTrailGradient}
              onUseVisualColorsChange={(linked) => (
                setVisualLayerColorLinked('trails', linked)
              )}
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

      {displayMode === 'flat' && <CompactCellSizingSummary />}
    </CollapsibleSection>
  );
}
