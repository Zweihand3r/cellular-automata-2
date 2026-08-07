import { ArrowUp } from 'lucide-react';
import { hasMultipleLineages } from '../../constants/lineages';
import {
  AGE_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
import {
  REFRACTORY_GRADIENT_ARCHETYPES,
} from '../../constants/volumeVisualPresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  AgeGradientPresetList,
  RefractoryGradientPresetList,
} from '../components/domain/visual/GradientPresetList';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import { PanelScreen, PanelScreenContent } from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { ToolbarButton } from '../components/ui/ToolbarButton';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import { VolumeAgeVisualControls } from '../volume/VolumeAgeVisualControls';
import { VolumeControlLockLabel } from '../volume/VolumeControlLockLabel';
import { VolumeLineageStrengthControl } from '../volume/VolumeLineageStrengthControl';
import { VolumeMonoVisualControls } from '../volume/VolumeMonoVisualControls';
import { VolumeRandomizerLockToolbarButton } from '../volume/VolumeRandomizerLockToolbarButton';
import { VolumeRefractoryVisualControls } from '../volume/VolumeRefractoryVisualControls';
import { VolumeShadingModeSelect } from '../volume/VolumeShadingModeSelect';
import './VisualCustomizationScreen.css';

export function VolumeVisualCustomizationScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  const {
    contentRef,
    scrollbar,
    scrollElement,
  } = usePanelScreenScroll({
    screen: 'visual-customization',
  });
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const colorMode = useVolumeInstrumentStore((state) => state.colorMode);
  const lineageColorEnabled = useVolumeInstrumentStore(
    (state) => state.lineageColorEnabled,
  );
  const lineages = useVolumeInstrumentStore((state) => state.lineages);
  const refractoryAliveColor = useVolumeInstrumentStore(
    (state) => state.refractoryAliveColor,
  );
  const selectAgeGradientPreset = useVolumeInstrumentStore(
    (state) => state.selectAgeGradientPreset,
  );
  const selectRefractoryGradientPreset = useVolumeInstrumentStore(
    (state) => state.selectRefractoryGradientPreset,
  );
  const setBackgroundColor = useVolumeInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const setRefractoryAliveColor = useVolumeInstrumentStore(
    (state) => state.setRefractoryAliveColor,
  );
  const randomizeAgeGradient = useVolumeRandomizerStore(
    (state) => state.randomizeAgeGradient,
  );
  const randomizeLifecycleGradient = useVolumeRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const randomizeRefractoryGradient = useVolumeRandomizerStore(
    (state) => state.randomizeRefractoryGradient,
  );
  const selectedAgeArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const selectedLifecycleArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.lifecycleGradient,
  );
  const selectedRefractoryArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.refractoryGradient,
  );
  const setRandomizerArchetype = useVolumeRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const showsLineageStrength = (
    lineageColorEnabled && hasMultipleLineages(lineages)
  );

  const scrollToTop = () => {
    scrollElement?.scrollTo({
      behavior: 'smooth',
      top: 0,
    });
  };

  return (
    <PanelScreen className="visual-customization-screen">
      <PanelScreenHeader
        actions={[
          <VolumeRandomizerLockToolbarButton
            key="visual-lock"
            target="visual"
          />,
          colorMode === 'lifecycle'
            ? (
              <CollapseSectionsButton
                key="collapse"
                sectionIds={[
                  'volume-visual-lifecycle-age',
                  'volume-visual-lifecycle-refractory',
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
            <VolumeControlLockLabel
              label="Background"
              target="backgroundColor"
            />
            <ColorPicker
              aria-label="Background color"
              value={backgroundColor}
              onChange={setBackgroundColor}
            />
          </div>

          <VolumeShadingModeSelect />

          {colorMode === 'age' && (
            <VisualRandomizerControls
              ariaLabel="Age randomizer archetype"
              buttonLabel="Randomize age gradient"
              options={AGE_GRADIENT_ARCHETYPES}
              value={selectedAgeArchetype}
              onChange={(value) => (
                setRandomizerArchetype('ageGradient', value)
              )}
              onRandomize={randomizeAgeGradient}
            />
          )}
          {colorMode === 'refractory' && (
            <VisualRandomizerControls
              ariaLabel="Refractory randomizer archetype"
              buttonLabel="Randomize refractory gradient"
              options={REFRACTORY_GRADIENT_ARCHETYPES}
              value={selectedRefractoryArchetype}
              onChange={(value) => (
                setRandomizerArchetype('refractoryGradient', value)
              )}
              onRandomize={randomizeRefractoryGradient}
            />
          )}
          {colorMode === 'lifecycle' && (
            <VisualRandomizerControls
              ariaLabel="Lifecycle randomizer archetype"
              buttonLabel="Randomize lifecycle gradients"
              options={LIFECYCLE_GRADIENT_ARCHETYPES}
              value={selectedLifecycleArchetype}
              onChange={(value) => (
                setRandomizerArchetype('lifecycleGradient', value)
              )}
              onRandomize={randomizeLifecycleGradient}
            />
          )}

          {colorMode === 'mono' && (
            <>
              <VolumeMonoVisualControls />
              {showsLineageStrength && <VolumeLineageStrengthControl />}
            </>
          )}
          {colorMode === 'age' && (
            <>
              <VolumeAgeVisualControls />
              {showsLineageStrength && <VolumeLineageStrengthControl />}
            </>
          )}
          {colorMode === 'refractory' && (
            <>
              <div className="age-background-row">
                <span>Alive color</span>
                <ColorPicker
                  aria-label="Refractory alive color"
                  value={refractoryAliveColor}
                  onChange={setRefractoryAliveColor}
                />
              </div>
              <VolumeRefractoryVisualControls />
              {showsLineageStrength && <VolumeLineageStrengthControl />}
            </>
          )}
          {colorMode === 'lifecycle' && (
            <>
              <CollapsibleSectionStack
                className="lifecycle-gradient-sections"
                variant="nested"
              >
                <CollapsibleSection
                  sectionId="volume-visual-lifecycle-age"
                  title="Age Gradient"
                >
                  <VolumeAgeVisualControls />
                </CollapsibleSection>
                <CollapsibleSection
                  sectionId="volume-visual-lifecycle-refractory"
                  title="Refractory Gradient"
                >
                  <VolumeRefractoryVisualControls />
                </CollapsibleSection>
              </CollapsibleSectionStack>
              {showsLineageStrength && <VolumeLineageStrengthControl />}
            </>
          )}
        </div>

        {colorMode === 'age' && (
          <AgeGradientPresetList
            onSelectPreset={selectAgeGradientPreset}
          />
        )}
        {colorMode === 'refractory' && (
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
