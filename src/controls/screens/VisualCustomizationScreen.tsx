import { ArrowUp, Repeat2 } from 'lucide-react';
import {
  AGE_GRADIENT_STYLES,
  TRAIL_GRADIENT_STYLES,
  VISUAL_FAMILY_ARCHETYPES,
} from '../../constants/visualPresets';
import { REFRACTORY_LAYER_STYLES } from '../../visual/refractoryLayerRandomizer';
import { getVisualCompositionId } from '../../constants/visualCompositions';
import {
  selectLineageColorsActive,
  useInstrumentStore,
} from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { RandomizerLockToolbarButton } from '../components/domain/randomizer/RandomizerLockToolbarButton';
import { PhaseLengthToolbarControl } from '../components/domain/visual/PhaseLengthToolbarControl';
import { VisualCompositionSelectView } from '../components/domain/visual/VisualCompositionSelectView';
import { VisualLayerToolbarToggle } from '../components/domain/visual/VisualLayerToolbarToggle';
import { VisualRandomizerToolbarButton } from '../components/domain/visual/VisualRandomizerToolbarButton';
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
import { ToolbarButton } from '../components/ui/ToolbarButton';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { LineageStrengthControl } from '../sections/lineage/LineageStrengthControl';
import { AgeVisualControls } from '../sections/visual/AgeVisualControls';
import { MonoVisualControls } from '../sections/visual/MonoVisualControls';
import { PersistenceVisualControls } from '../sections/visual/PersistenceVisualControls';
import { RefractoryVisualControls } from '../sections/visual/RefractoryVisualControls';
import { TrailVisualControls } from '../sections/visual/TrailVisualControls';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import './VisualCustomizationScreen.css';

const LAYER_HEADER_CONTROL_SIZE = 26;

type VisualCustomizationScreenProps = {
  onBack: () => void;
};

export function VisualCustomizationScreen({
  onBack,
}: VisualCustomizationScreenProps) {
  const { contentRef, scrollbar, scrollElement } = usePanelScreenScroll({
    screen: 'visual-customization',
  });
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const trailOnset = useInstrumentStore((state) => state.trailOnset);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const lineageColorsActive = useInstrumentStore(selectLineageColorsActive);
  const setBackgroundColor = useInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const applyVisualComposition = useInstrumentStore(
    (state) => state.applyVisualComposition,
  );
  const setTrailOnset = useInstrumentStore((state) => state.setTrailOnset);
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setTrailLength = useInstrumentStore((state) => state.setTrailLength);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const toggleVisualLayer = useInstrumentStore(
    (state) => state.toggleVisualLayer,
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
  const selectedVisualFamilyArchetype = useRandomizerStore(
    (state) => state.strategies.visualFamily,
  );
  const randomizeVisualFamily = useRandomizerStore(
    (state) => state.randomizeVisualFamily,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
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
  const handleAgeArchetypeChange = (value: typeof selectedAgeGradientStyle) => {
    setRandomizerStrategy('ageGradient', value);
  };
  const handleRefractoryRandomize = () => randomizeRefractoryGradient();
  const handleRefractoryArchetypeChange = (
    value: typeof selectedRefractoryGradientStyle,
  ) => {
    setRandomizerStrategy('refractoryGradient', value);
  };
  const handleTrailRandomize = () => randomizeTrailGradient();
  const handleTrailArchetypeChange = (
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

          <VisualCompositionSelectView
            label={(
              <ControlLockLabel label="Composition" target="composition" />
            )}
            value={compositionId}
            onChange={applyVisualComposition}
          />

          <VisualRandomizerControls
            ariaLabel="Visual family archetype"
            buttonLabel="Randomize visual family"
            options={VISUAL_FAMILY_ARCHETYPES}
            value={selectedVisualFamilyArchetype}
            onChange={(value) => (
              setRandomizerStrategy('visualFamily', value)
            )}
            onRandomize={randomizeVisualFamily}
          />
        </PanelScreenInset>

        <CollapsibleSectionStack className="visual-layer-sections">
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
                    options={AGE_GRADIENT_STYLES}
                    selectedValue={selectedAgeGradientStyle}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onRandomize={handleAgeRandomize}
                    onSelect={handleAgeArchetypeChange}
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
              options={AGE_GRADIENT_STYLES}
              value={selectedAgeGradientStyle}
              onChange={(value) => setRandomizerStrategy('ageGradient', value)}
              onRandomize={handleAgeRandomize}
            />
            <AgeVisualControls />
          </CollapsibleSection>

          <CollapsibleSection
            controls={[
              {
                content: (
                  <VisualRandomizerToolbarButton
                    layerName="Refractory"
                    options={REFRACTORY_LAYER_STYLES}
                    selectedValue={selectedRefractoryGradientStyle}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onRandomize={handleRefractoryRandomize}
                    onSelect={handleRefractoryArchetypeChange}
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
            <RefractoryVisualControls showAliveColor={false} />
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
                    options={TRAIL_GRADIENT_STYLES}
                    selectedValue={selectedTrailGradientStyle}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onRandomize={handleTrailRandomize}
                    onSelect={handleTrailArchetypeChange}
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
              options={TRAIL_GRADIENT_STYLES}
              value={selectedTrailGradientStyle}
              onChange={(value) => (
                setRandomizerStrategy('trailGradient', value)
              )}
              onRandomize={handleTrailRandomize}
            />
            <TrailVisualControls />
          </CollapsibleSection>
        </CollapsibleSectionStack>

        <PanelScreenInset className="visual-customization-output-controls">
          {lineageColorsActive && <LineageStrengthControl />}
          <PersistenceVisualControls />
        </PanelScreenInset>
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
