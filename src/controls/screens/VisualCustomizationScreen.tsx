import { ArrowUp } from 'lucide-react';
import {
  AGE_GRADIENT_STYLES,
  TRAIL_GRADIENT_STYLES,
  LIFECYCLE_GRADIENT_STYLES,
} from '../../constants/visualPresets';
import { visualLayersToLegacyShadingMode } from '../../visual/visualLayerCompatibility';
import {
  selectLineageColorsActive,
  useInstrumentStore,
} from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { ToolbarButton } from '../components/ui/ToolbarButton';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { PanelScreen, PanelScreenContent } from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { RandomizerLockToolbarButton } from '../components/domain/randomizer/RandomizerLockToolbarButton';
import {
  AgeGradientPresetList,
  TrailGradientPresetList,
  RefractoryGradientPresetList,
} from '../components/domain/visual/GradientPresetList';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { LineageStrengthControl } from '../sections/lineage/LineageStrengthControl';
import { AgeVisualControls } from '../sections/visual/AgeVisualControls';
import { TrailVisualControls } from '../sections/visual/TrailVisualControls';
import { MonoVisualControls } from '../sections/visual/MonoVisualControls';
import { RefractoryVisualControls } from '../sections/visual/RefractoryVisualControls';
import { ShadingModeSelect } from '../sections/visual/ShadingModeSelect';
import { PersistenceVisualControls } from '../sections/visual/PersistenceVisualControls';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import './VisualCustomizationScreen.css';

type VisualCustomizationScreenProps = {
  onBack: () => void;
};

export function VisualCustomizationScreen({ onBack }: VisualCustomizationScreenProps) {
  const {
    contentRef,
    scrollbar,
    scrollElement,
  } = usePanelScreenScroll({
    screen: 'visual-customization',
  });
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const shadingMode = visualLayersToLegacyShadingMode(visualLayers);
  const lineageColorsActive = useInstrumentStore(selectLineageColorsActive);
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const selectAgeGradientPreset = useInstrumentStore((state) => state.selectAgeGradientPreset);
  const selectTrailGradientPreset = useInstrumentStore(
    (state) => state.selectTrailGradientPreset,
  );
  const selectRefractoryGradientPreset = useInstrumentStore(
    (state) => state.selectRefractoryGradientPreset,
  );
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const setMonoColor = useInstrumentStore((state) => state.setMonoColor);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeTrailGradient = useRandomizerStore((state) => state.randomizeTrailGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const selectedAgeGradientStyle = useRandomizerStore(
    (state) => state.strategies.ageGradient,
  );
  const selectedTrailGradientStyle = useRandomizerStore(
    (state) => state.strategies.trailGradient,
  );
  const selectedLifecycleGradientStyle = useRandomizerStore(
    (state) => state.strategies.lifecycleGradient,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );

  const scrollToTop = () => {
    scrollElement?.scrollTo({
      behavior: 'smooth',
      top: 0,
    });
  };

  const handleAgeRandomize = () => {
    randomizeAgeGradient();
  };

  const handleTrailRandomize = () => {
    randomizeTrailGradient();
  };

  const handleLifecycleRandomize = () => {
    randomizeLifecycleGradient();
  };

  const showsLineageStrength = lineageColorsActive;

  return (
    <PanelScreen className="visual-customization-screen">
      <PanelScreenHeader
        actions={[
          <RandomizerLockToolbarButton key="visual-lock" target="visual" />,
          shadingMode === 'lifecycle'
            ? (
            <CollapseSectionsButton
              key="collapse"
              sectionIds={[
                'visual-lifecycle-age',
                'visual-lifecycle-trails',
              ]}
            />
            )
            : null,
        ]}
        title="Visual customization"
        onBack={onBack}
      />

      <PanelScreenContent
        className="visual-customization-content"
        inset
        ref={contentRef}
      >
        <div className="visual-customization-editor">
          <div className="age-background-row">
            <ControlLockLabel
              label="Background"
              target="backgroundColor"
            />
            <ColorPicker
              aria-label="Background color"
              value={backgroundColor}
              onChange={setBackgroundColor}
            />
          </div>

          <ShadingModeSelect />

          {shadingMode === 'age' && (
            <VisualRandomizerControls
              ariaLabel="Age randomizer style"
              buttonLabel="Randomize age gradient"
              options={AGE_GRADIENT_STYLES}
              value={selectedAgeGradientStyle}
              onChange={(value) => setRandomizerStrategy('ageGradient', value)}
              onRandomize={handleAgeRandomize}
            />
          )}
          {shadingMode === 'decay' && (
            <VisualRandomizerControls
              ariaLabel="Trails randomizer style"
              buttonLabel="Randomize Trails gradient"
              options={TRAIL_GRADIENT_STYLES}
              value={selectedTrailGradientStyle}
              onChange={(value) => setRandomizerStrategy('trailGradient', value)}
              onRandomize={handleTrailRandomize}
            />
          )}
          {shadingMode === 'lifecycle' && (
            <VisualRandomizerControls
              ariaLabel="Lifecycle randomizer style"
              buttonLabel="Randomize lifecycle gradients"
              options={LIFECYCLE_GRADIENT_STYLES}
              value={selectedLifecycleGradientStyle}
              onChange={(value) => setRandomizerStrategy('lifecycleGradient', value)}
              onRandomize={handleLifecycleRandomize}
            />
          )}
          {shadingMode === 'refractory' && (
            <>
              <RefractoryVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
            </>
          )}

          {shadingMode === 'mono' && (
            <>
              <MonoVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
              <PersistenceVisualControls />
            </>
          )}
          {shadingMode === 'age' && (
            <>
              <AgeVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
              <PersistenceVisualControls />
            </>
          )}
          {shadingMode === 'decay' && (
            <>
              <div className="age-background-row">
                <span>Alive color</span>
                <ColorPicker
                  aria-label="Alive color"
                  value={monoColor}
                  onChange={setMonoColor}
                />
              </div>

              <TrailVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
            </>
          )}
          {shadingMode === 'lifecycle' && (
            <>
              <CollapsibleSectionStack
                className="lifecycle-gradient-sections"
                variant="nested"
              >
                <CollapsibleSection
                  sectionId="visual-lifecycle-age"
                  title="Age Gradient"
                >
                  <AgeVisualControls />
                </CollapsibleSection>
                <CollapsibleSection
                  sectionId="visual-lifecycle-trails"
                  title="Trails Gradient"
                >
                  <TrailVisualControls />
                </CollapsibleSection>
              </CollapsibleSectionStack>
              {showsLineageStrength && <LineageStrengthControl />}
            </>
          )}
        </div>

        {shadingMode === 'age' && (
          <AgeGradientPresetList
            onSelectPreset={selectAgeGradientPreset}
          />
        )}
        {shadingMode === 'decay' && (
          <TrailGradientPresetList
            onSelectPreset={selectTrailGradientPreset}
          />
        )}
        {shadingMode === 'refractory' && (
          <RefractoryGradientPresetList
            onSelectPreset={selectRefractoryGradientPreset}
          />
        )}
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
