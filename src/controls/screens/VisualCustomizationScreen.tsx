import { ArrowUp } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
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
  DecayGradientPresetList,
  RefractoryGradientPresetList,
} from '../components/domain/visual/GradientPresetList';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { LineageStrengthControl } from '../sections/lineage/LineageStrengthControl';
import { AgeVisualControls } from '../sections/visual/AgeVisualControls';
import { DecayVisualControls } from '../sections/visual/DecayVisualControls';
import { MonoVisualControls } from '../sections/visual/MonoVisualControls';
import { RefractoryVisualControls } from '../sections/visual/RefractoryVisualControls';
import { ShadingModeSelect } from '../sections/visual/ShadingModeSelect';
import { TrailVisualControls } from '../sections/visual/TrailVisualControls';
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
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const lineageColorsActive = useInstrumentStore(selectLineageColorsActive);
  const decayAliveColor = useInstrumentStore((state) => state.decayAliveColor);
  const selectAgeGradientPreset = useInstrumentStore((state) => state.selectAgeGradientPreset);
  const selectDecayGradientPreset = useInstrumentStore(
    (state) => state.selectDecayGradientPreset,
  );
  const selectRefractoryGradientPreset = useInstrumentStore(
    (state) => state.selectRefractoryGradientPreset,
  );
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const setDecayAliveColor = useInstrumentStore((state) => state.setDecayAliveColor);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeDecayGradient = useRandomizerStore((state) => state.randomizeDecayGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const selectedAgeArchetype = useRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const selectedDecayArchetype = useRandomizerStore(
    (state) => state.archetypes.decayGradient,
  );
  const selectedLifecycleArchetype = useRandomizerStore(
    (state) => state.archetypes.lifecycleGradient,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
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

  const handleDecayRandomize = () => {
    randomizeDecayGradient();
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
                'visual-lifecycle-decay',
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
              ariaLabel="Age randomizer archetype"
              buttonLabel="Randomize age gradient"
              options={AGE_GRADIENT_ARCHETYPES}
              value={selectedAgeArchetype}
              onChange={(value) => setRandomizerArchetype('ageGradient', value)}
              onRandomize={handleAgeRandomize}
            />
          )}
          {shadingMode === 'decay' && (
            <VisualRandomizerControls
              ariaLabel="Decay randomizer archetype"
              buttonLabel="Randomize decay gradient"
              options={DECAY_GRADIENT_ARCHETYPES}
              value={selectedDecayArchetype}
              onChange={(value) => setRandomizerArchetype('decayGradient', value)}
              onRandomize={handleDecayRandomize}
            />
          )}
          {shadingMode === 'lifecycle' && (
            <VisualRandomizerControls
              ariaLabel="Lifecycle randomizer archetype"
              buttonLabel="Randomize lifecycle gradients"
              options={LIFECYCLE_GRADIENT_ARCHETYPES}
              value={selectedLifecycleArchetype}
              onChange={(value) => setRandomizerArchetype('lifecycleGradient', value)}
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
              <TrailVisualControls />
            </>
          )}
          {shadingMode === 'age' && (
            <>
              <AgeVisualControls />
              {showsLineageStrength && <LineageStrengthControl />}
              <TrailVisualControls />
            </>
          )}
          {shadingMode === 'decay' && (
            <>
              <div className="age-background-row">
                <span>Alive color</span>
                <ColorPicker
                  aria-label="Alive color"
                  value={decayAliveColor}
                  onChange={setDecayAliveColor}
                />
              </div>

              <DecayVisualControls />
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
                  sectionId="visual-lifecycle-decay"
                  title="Decay Gradient"
                >
                  <DecayVisualControls />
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
          <DecayGradientPresetList
            onSelectPreset={selectDecayGradientPreset}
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
