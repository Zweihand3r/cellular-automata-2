import { ArrowUp, Eye, EyeOff, Repeat2 } from 'lucide-react';
import { CELL_SHAPE_OPTIONS } from '../../constants/cellShapes';
import {
  VISUAL_FAMILY_STRATEGIES,
} from '../../constants/visualPresets';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../visual/visualLayerRandomizerContract';
import { getVisualCompositionId } from '../../constants/visualCompositions';
import { applyVisualPreset } from '../../state/applyVisualPreset';
import {
  selectLineageColorsActive,
  useInstrumentStore,
} from '../../state/useInstrumentStore';
import { selectNoCellColorsVisible } from '../../state/instrument/selectors';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { RANDOMIZER_LOCK_LABELS } from '../components/domain/randomizer/randomizerLockLabels';
import { RandomizerLockToolbarButton } from '../components/domain/randomizer/RandomizerLockToolbarButton';
import { SceneClayNote } from '../components/domain/scene/SceneClayNote';
import { PhaseLengthToolbarControl } from '../components/domain/visual/PhaseLengthToolbarControl';
import { VisualCompositionSelectView } from '../components/domain/visual/VisualCompositionSelectView';
import { VisualLayerToolbarToggle } from '../components/domain/visual/VisualLayerToolbarToggle';
import { NoVisibleCellColorsNotice } from '../components/domain/visual/NoVisibleCellColorsNotice';
import { VisualPresetList } from '../components/domain/visual/VisualPresetList';
import { VisualRandomizerToolbarButton } from '../components/domain/visual/VisualRandomizerToolbarButton';
import {
  formatLayerGradientRoll,
  formatVisualGenerationContext,
} from '../components/domain/visual/visualRandomizerPresentation';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { ButtonGroup, ButtonGroupToggle } from '../components/ui/ButtonGroup';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { Select } from '../components/ui/select/Select';
import { ToolbarButton } from '../components/ui/ToolbarButton';
import { ToolbarToggle } from '../components/ui/ToolbarToggle';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { LineageStrengthControl } from '../sections/lineage/LineageStrengthControl';
import { AgeVisualControls } from '../sections/visual/AgeVisualControls';
import { MonoVisualControls } from '../sections/visual/MonoVisualControls';
import { RefractoryVisualControls } from '../sections/visual/RefractoryVisualControls';
import { TrailVisualControls } from '../sections/visual/TrailVisualControls';
import { VisualEffectsControls } from '../sections/visual/VisualEffectsControls';
import { CellSizingControls } from '../sections/visual/CellSizingControls';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import { StateTextureVisualCustomizationScreen } from './StateTextureVisualCustomizationScreen';
import './VisualCustomizationScreen.css';

const LAYER_HEADER_CONTROL_SIZE = 26;

type VisualCustomizationScreenProps = {
  onBack: () => void;
};

export function VisualCustomizationScreen({
  onBack,
}: VisualCustomizationScreenProps) {
  const visualOutputMode = useInstrumentStore((state) => state.visualOutputMode);

  return visualOutputMode === 'state-texture'
    ? <StateTextureVisualCustomizationScreen onBack={onBack} />
    : <ComposedVisualCustomizationScreen onBack={onBack} />;
}

function ComposedVisualCustomizationScreen({
  onBack,
}: VisualCustomizationScreenProps) {
  const { contentRef, scrollbar, scrollElement } = usePanelScreenScroll({
    screen: 'visual-customization',
  });
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const cellShape = useInstrumentStore((state) => state.cellShape);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const noCellColorsVisible = useInstrumentStore(selectNoCellColorsVisible);
  const trailOnset = useInstrumentStore((state) => state.trailOnset);
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const trailGradientStops = useInstrumentStore(
    (state) => state.trailGradientStops,
  );
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const cellSizingEnabled = useInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const lineageColorsActive = useInstrumentStore(selectLineageColorsActive);
  const setBackgroundColor = useInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const setCellShape = useInstrumentStore((state) => state.setCellShape);
  const setMonoColorEnabled = useInstrumentStore(
    (state) => state.setMonoColorEnabled,
  );
  const applyVisualComposition = useInstrumentStore(
    (state) => state.applyVisualComposition,
  );
  const setTrailOnset = useInstrumentStore((state) => state.setTrailOnset);
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setCellSizingEnabled = useInstrumentStore(
    (state) => state.setCellSizingEnabled,
  );
  const setTrailLength = useInstrumentStore((state) => state.setTrailLength);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const toggleVisualLayer = useInstrumentStore(
    (state) => state.toggleVisualLayer,
  );
  const cellSizingLocked = useRandomizerStore(
    (state) => state.locks.cellSizing,
  );
  const layerGradientRolls = useRandomizerStore(
    (state) => state.layerGradientRolls,
  );
  const toggleRandomizerLock = useRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const randomizeAgeGradient = useRandomizerStore(
    (state) => state.randomizeAgeGradient,
  );
  const randomizeTrailGradient = useRandomizerStore(
    (state) => state.randomizeTrailGradient,
  );
  const randomizeRefractoryGradient = useRandomizerStore(
    (state) => state.randomizeRefractoryGradient,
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
  const visualLayerColorLinks = useRandomizerStore(
    (state) => state.visualLayerColorLinks,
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
  const compositionId = getVisualCompositionId(visualLayers);

  const scrollToTop = () => scrollElement?.scrollTo({
    behavior: 'smooth',
    top: 0,
  });
  const handleAgeLayerToggle = () => toggleVisualLayer('age');
  const handleRefractoryLayerToggle = () => toggleVisualLayer('refractory');
  const handleTrailsLayerToggle = () => toggleVisualLayer('trails');
  const handleAgeRandomize = () => randomizeAgeGradient();
  const handleAgeStyleChange = (value: typeof selectedAgeGradientStyle) => {
    setRandomizerStrategy('ageGradient', value);
  };
  const handleRefractoryRandomize = () => randomizeRefractoryGradient();
  const handleRefractoryStyleChange = (
    value: typeof selectedRefractoryGradientStyle,
  ) => {
    setRandomizerStrategy('refractoryGradient', value);
  };
  const handleTrailRandomize = () => randomizeTrailGradient();
  const handleTrailStyleChange = (
    value: typeof selectedTrailGradientStyle,
  ) => {
    setRandomizerStrategy('trailGradient', value);
  };

  return (
    <PanelScreen className="visual-customization-screen">
      <PanelScreenHeader
        actions={[
          <RandomizerLockToolbarButton key="visual-lock" target="visual" />,
          <CollapseSectionsButton
            key="collapse"
            sectionIds={[
              'visual-age',
              'visual-refractory',
              'visual-trails',
              'visual-cell-sizing',
              'visual-effects',
              'visual-presets',
            ]}
          />,
        ]}
        title="Visual editor"
        onBack={onBack}
      />

      <PanelScreenContent
        className="visual-customization-content"
        ref={contentRef}
      >
        <PanelScreenInset className="visual-customization-base-controls">
          <SceneClayNote />
          <ControlFieldRow
            label={(
              <ControlLockLabel
                label="Background"
                target="backgroundColor"
              />
            )}
          >
            <ColorPicker
              aria-label="Background color"
              value={backgroundColor}
              onChange={setBackgroundColor}
            />
          </ControlFieldRow>

          <MonoVisualControls />

          <ControlFieldRow label="Cell shape">
            <Select
              ariaLabel="Cell shape"
              disabled={displayMode !== 'flat'}
              options={CELL_SHAPE_OPTIONS}
              title={displayMode === 'flat'
                ? 'Cell shape'
                : 'Cell shape is available only in the Flat display'}
              value={cellShape}
              onChange={setCellShape}
            />
          </ControlFieldRow>

          <VisualCompositionSelectView
            label={(
              <ControlLockLabel label="Composition" target="composition" />
            )}
            value={compositionId}
            onChange={applyVisualComposition}
          />

          {noCellColorsVisible && (
            <NoVisibleCellColorsNotice
              onShowAlive={() => setMonoColorEnabled(true)}
            />
          )}

          <VisualRandomizerControls
            ariaLabel="Randomize visual style"
            buttonLabel="Randomize visual style"
            label="Randomize visual style"
            options={VISUAL_FAMILY_STRATEGIES}
            summary={formatVisualGenerationContext(
              visualGenerationFamilyStrategy,
            )}
            value={selectedVisualFamilyStrategy}
            onChange={(value) => (
              setRandomizerStrategy('visualFamily', value)
            )}
            onRandomize={randomizeVisualFamily}
          />
        </PanelScreenInset>

        {lineageColorsActive && (
          <PanelScreenInset className="visual-customization-output-controls">
            <LineageStrengthControl />
          </PanelScreenInset>
        )}

        <CollapsibleSectionStack className="visual-customization-sections">
          <CollapsibleSection
            controls={[
              {
                icon: Repeat2,
                id: 'visual-age-loop',
                label: 'Enable Age loop',
                pressed: ageLoop,
                pressedLabel: 'Disable Age loop',
                visibility: 'collapsed',
                onToggle: () => setAgeLoop(!ageLoop),
              },
              {
                content: (
                  <PhaseLengthToolbarControl
                    length={ageLength}
                    phaseName="Age"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onLengthChange={setAgeLength}
                  />
                ),
                id: 'visual-age-length',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualRandomizerToolbarButton
                    layerName="Age"
                    options={AGE_LAYER_RANDOMIZER_STYLES}
                    selectedValue={selectedAgeGradientStyle}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    useVisualColors={visualLayerColorLinks.age}
                    onRandomize={handleAgeRandomize}
                    onUseVisualColorsChange={(linked) => (
                      setVisualLayerColorLinked('age', linked)
                    )}
                    onSelect={handleAgeStyleChange}
                  />
                ),
                id: 'visual-age-randomize',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualLayerToolbarToggle
                    enabled={visualLayers.age}
                    layerName="Age"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onToggle={handleAgeLayerToggle}
                  />
                ),
                id: 'visual-age-enabled',
              },
            ]}
            sectionId="visual-age"
            title="Age"
          >
            <VisualRandomizerControls
              ariaLabel="Age randomizer style"
              buttonLabel="Randomize age gradient"
              layerName="Age"
              options={AGE_LAYER_RANDOMIZER_STYLES}
              summary={formatLayerGradientRoll(
                layerGradientRolls.age,
                ageGradientStops,
              )}
              useVisualColors={visualLayerColorLinks.age}
              value={selectedAgeGradientStyle}
              onChange={(value) => setRandomizerStrategy('ageGradient', value)}
              onRandomize={handleAgeRandomize}
              onUseVisualColorsChange={(linked) => (
                setVisualLayerColorLinked('age', linked)
              )}
            />
            <AgeVisualControls />
          </CollapsibleSection>

          <CollapsibleSection
            controls={[
              {
                content: (
                  <VisualRandomizerToolbarButton
                    layerName="Refractory"
                    options={REFRACTORY_LAYER_RANDOMIZER_STYLES}
                    selectedValue={selectedRefractoryGradientStyle}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    useVisualColors={visualLayerColorLinks.refractory}
                    onRandomize={handleRefractoryRandomize}
                    onUseVisualColorsChange={(linked) => (
                      setVisualLayerColorLinked('refractory', linked)
                    )}
                    onSelect={handleRefractoryStyleChange}
                  />
                ),
                id: 'visual-refractory-randomize',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualLayerToolbarToggle
                    enabled={visualLayers.refractory}
                    layerName="Refractory"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onToggle={handleRefractoryLayerToggle}
                  />
                ),
                id: 'visual-refractory-enabled',
              },
            ]}
            sectionId="visual-refractory"
            title="Refractory"
          >
            <RefractoryVisualControls />
          </CollapsibleSection>

          <CollapsibleSection
            controls={[
              {
                icon: Repeat2,
                id: 'visual-trails-loop',
                label: 'Enable Trails loop',
                pressed: trailLoop,
                pressedLabel: 'Disable Trails loop',
                visibility: 'collapsed',
                onToggle: () => setTrailLoop(!trailLoop),
              },
              {
                content: (
                  <PhaseLengthToolbarControl
                    length={trailLength}
                    phaseName="Trails"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onLengthChange={setTrailLength}
                  />
                ),
                id: 'visual-trails-length',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualRandomizerToolbarButton
                    layerName="Trails"
                    options={TRAIL_LAYER_RANDOMIZER_STYLES}
                    selectedValue={selectedTrailGradientStyle}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    useVisualColors={visualLayerColorLinks.trails}
                    onRandomize={handleTrailRandomize}
                    onUseVisualColorsChange={(linked) => (
                      setVisualLayerColorLinked('trails', linked)
                    )}
                    onSelect={handleTrailStyleChange}
                  />
                ),
                id: 'visual-trails-randomize',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualLayerToolbarToggle
                    enabled={visualLayers.trails}
                    layerName="Trails"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onToggle={handleTrailsLayerToggle}
                  />
                ),
                id: 'visual-trails-enabled',
              },
            ]}
            sectionId="visual-trails"
            title="Trails"
          >
            <ControlFieldRow
              label={<ControlLockLabel label="Onset" target="trailOnset" />}
            >
              <ButtonGroup ariaLabel="Trails onset" sizing="content">
                <ButtonGroupToggle
                  pressed={trailOnset === 'at-death'}
                  onToggle={() => setTrailOnset('at-death')}
                >
                  At death
                </ButtonGroupToggle>
                <ButtonGroupToggle
                  pressed={trailOnset === 'after-refractory'}
                  onToggle={() => setTrailOnset('after-refractory')}
                >
                  After refractory
                </ButtonGroupToggle>
              </ButtonGroup>
            </ControlFieldRow>
            <VisualRandomizerControls
              ariaLabel="Trails randomizer style"
              buttonLabel="Randomize Trails gradient"
              layerName="Trails"
              options={TRAIL_LAYER_RANDOMIZER_STYLES}
              summary={formatLayerGradientRoll(
                layerGradientRolls.trails,
                trailGradientStops,
              )}
              useVisualColors={visualLayerColorLinks.trails}
              value={selectedTrailGradientStyle}
              onChange={(value) => (
                setRandomizerStrategy('trailGradient', value)
              )}
              onRandomize={handleTrailRandomize}
              onUseVisualColorsChange={(linked) => (
                setVisualLayerColorLinked('trails', linked)
              )}
            />
            <TrailVisualControls />
          </CollapsibleSection>

          {displayMode === 'flat' && (
            <CollapsibleSection
              controls={[
                {
                  content: (
                    <ToolbarToggle
                      label="Enable cell sizing"
                      pressed={cellSizingEnabled}
                      pressedChildren={(
                        <Eye aria-hidden="true" strokeWidth={2.4} />
                      )}
                      pressedLabel="Disable cell sizing"
                      pressedText="On"
                      size={LAYER_HEADER_CONTROL_SIZE}
                      text="Off"
                      onToggle={() => (
                        setCellSizingEnabled(!cellSizingEnabled)
                      )}
                    >
                      <EyeOff aria-hidden="true" strokeWidth={2.4} />
                    </ToolbarToggle>
                  ),
                  id: 'visual-cell-sizing-enabled',
                },
              ]}
              lock={{
                isLocked: cellSizingLocked,
                label: RANDOMIZER_LOCK_LABELS.cellSizing,
                onToggle: () => toggleRandomizerLock('cellSizing'),
              }}
              sectionId="visual-cell-sizing"
              title="Cell sizing"
            >
              <CellSizingControls />
            </CollapsibleSection>
          )}

          <CollapsibleSection
            sectionId="visual-effects"
            title="Effects"
          >
            <VisualEffectsControls />
          </CollapsibleSection>

          <CollapsibleSection
            sectionId="visual-presets"
            title="Presets"
          >
            <VisualPresetList onSelectPreset={applyVisualPreset} />
          </CollapsibleSection>
        </CollapsibleSectionStack>
      </PanelScreenContent>

      <ToolbarButton
        className="age-scroll-top"
        label="Scroll to top"
        onClick={scrollToTop}
      >
        <ArrowUp size={18} strokeWidth={2.25} />
      </ToolbarButton>
      {scrollbar}
    </PanelScreen>
  );
}
