import { ArrowUp } from 'lucide-react';
import { hasMultipleLineages } from '../../constants/lineages';
import {
  AGE_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { AgeGradientPresetList } from '../components/domain/visual/GradientPresetList';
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
  const selectAgeGradientPreset = useVolumeInstrumentStore(
    (state) => state.selectAgeGradientPreset,
  );
  const setBackgroundColor = useVolumeInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const randomizeAgeGradient = useVolumeRandomizerStore(
    (state) => state.randomizeAgeGradient,
  );
  const selectedAgeArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.ageGradient,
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
        ]}
        title="Visual customization"
        onBack={onBack}
      />

      <PanelScreenContent
        className="visual-customization-content"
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

          {colorMode === 'mono' && <VolumeMonoVisualControls />}
          {colorMode === 'age' && <VolumeAgeVisualControls />}
          {showsLineageStrength && <VolumeLineageStrengthControl />}
        </div>

        {colorMode === 'age' && (
          <AgeGradientPresetList
            onSelectPreset={selectAgeGradientPreset}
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
