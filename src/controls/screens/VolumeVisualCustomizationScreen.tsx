import { useShallow } from 'zustand/react/shallow';
import { ArrowUp, Eye, EyeOff, Repeat2 } from 'lucide-react';
import { hasMultipleLineages } from '../../constants/lineages';
import { getVisualCompositionId } from '../../constants/visualCompositions';
import { VISUAL_FAMILY_STRATEGIES } from '../../constants/visualPresets';
import { applyVolumeVisualPreset } from '../../state/applyVolumeVisualPreset';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { areAnyCellColorsVisible } from '../../visual/livingCellColors';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../visual/visualLayerRandomizerContract';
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
import { CollapsibleSection, CollapsibleSectionStack } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { PanelScreen, PanelScreenContent, PanelScreenInset } from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { ButtonGroup, ButtonGroupToggle } from '../components/ui/ButtonGroup';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { ToolbarButton } from '../components/ui/ToolbarButton';
import { ToolbarToggle } from '../components/ui/ToolbarToggle';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import { VolumeAgeVisualControls } from '../volume/VolumeAgeVisualControls';
import { VolumeCellSizingControls } from '../volume/VolumeCellSizingControls';
import { VolumeClayNote } from '../volume/VolumeClayNote';
import { VolumeControlLockLabel } from '../volume/VolumeControlLockLabel';
import { VOLUME_LOCK_LABELS } from '../volume/volumeLockLabels';
import { VolumeLineageStrengthControl } from '../volume/VolumeLineageStrengthControl';
import { VolumeMonoVisualControls } from '../volume/VolumeMonoVisualControls';
import { VolumeVisualPaletteControls } from '../volume/VolumeVisualPaletteControls';
import { VolumeRandomizerLockToolbarButton } from '../volume/VolumeRandomizerLockToolbarButton';
import { VolumeRefractoryVisualControls } from '../volume/VolumeRefractoryVisualControls';
import { VolumeTrailVisualControls } from '../volume/VolumeTrailVisualControls';
import './VisualCustomizationScreen.css';

const LAYER_HEADER_CONTROL_SIZE = 26;

export function VolumeVisualCustomizationScreen({ onBack }: { onBack: () => void }) {
  const { contentRef, scrollbar, scrollElement } = usePanelScreenScroll({
    screen: 'visual-customization',
  });
  // Only the fields used here, so unrelated Volume edits skip this subtree.
  const state = useVolumeInstrumentStore(useShallow((store) => ({
    ageGradientStops: store.ageGradientStops,
    ageLength: store.ageLength,
    ageLoop: store.ageLoop,
    applyVisualComposition: store.applyVisualComposition,
    backgroundColor: store.backgroundColor,
    cellSizingEnabled: store.cellSizingEnabled,
    lineageColorEnabled: store.lineageColorEnabled,
    lineages: store.lineages,
    monoColorEnabled: store.monoColorEnabled,
    setAgeLength: store.setAgeLength,
    setAgeLoop: store.setAgeLoop,
    setBackgroundColor: store.setBackgroundColor,
    setCellSizingEnabled: store.setCellSizingEnabled,
    setMonoColorEnabled: store.setMonoColorEnabled,
    setTrailLength: store.setTrailLength,
    setTrailLoop: store.setTrailLoop,
    setTrailOnset: store.setTrailOnset,
    stateCount: store.stateCount,
    toggleVisualLayer: store.toggleVisualLayer,
    trailGradientStops: store.trailGradientStops,
    trailLength: store.trailLength,
    trailLoop: store.trailLoop,
    trailOnset: store.trailOnset,
    visualLayers: store.visualLayers,
  })));
  const randomizer = useVolumeRandomizerStore(useShallow((store) => ({
    layerGradientRolls: store.layerGradientRolls,
    locks: store.locks,
    randomizeAgeGradient: store.randomizeAgeGradient,
    randomizeRefractoryGradient: store.randomizeRefractoryGradient,
    randomizeTrailGradient: store.randomizeTrailGradient,
    randomizeVisualFamily: store.randomizeVisualFamily,
    setRandomizerStrategy: store.setRandomizerStrategy,
    strategies: store.strategies,
    toggleRandomizerLock: store.toggleRandomizerLock,
    visualGenerationContext: store.visualGenerationContext,
  })));
  const noCellColorsVisible = !areAnyCellColorsVisible(state);
  const compositionId = getVisualCompositionId(state.visualLayers);
  const showsLineageStrength = state.lineageColorEnabled
    && hasMultipleLineages(state.lineages);

  return (
    <PanelScreen className="visual-customization-screen">
      <PanelScreenHeader
        actions={[
          <VolumeRandomizerLockToolbarButton key="visual-lock" target="visual" />,
          <CollapseSectionsButton
            key="collapse"
            sectionIds={[
              'volume-visual-age',
              'volume-visual-refractory',
              'volume-visual-trails',
              'volume-visual-cell-sizing',
              'volume-visual-presets',
            ]}
          />,
        ]}
        title="Visual editor"
        onBack={onBack}
      />

      <PanelScreenContent className="visual-customization-content" ref={contentRef}>
        <PanelScreenInset className="visual-customization-base-controls">
          <VolumeClayNote />
          <ControlFieldRow
            label={<VolumeControlLockLabel label="Background" target="backgroundColor" />}
          >
            <ColorPicker
              aria-label="Background color"
              value={state.backgroundColor}
              onChange={state.setBackgroundColor}
            />
          </ControlFieldRow>
          <VolumeMonoVisualControls />
          <VisualCompositionSelectView
            label={<VolumeControlLockLabel label="Composition" target="composition" />}
            value={compositionId}
            onChange={state.applyVisualComposition}
          />
          {noCellColorsVisible && (
            <NoVisibleCellColorsNotice onShowAlive={() => state.setMonoColorEnabled(true)} />
          )}
          <VisualRandomizerControls
            ariaLabel="Randomize recipe"
            buttonLabel="Randomize recipe"
            label="Randomize recipe"
            options={VISUAL_FAMILY_STRATEGIES}
            summary={formatVisualGenerationContext(
              randomizer.visualGenerationContext.familyStrategy,
              randomizer.visualGenerationContext.preset,
              { age: state.ageGradientStops, trails: state.trailGradientStops },
            )}
            value={randomizer.strategies.visualFamily}
            onChange={(value) => randomizer.setRandomizerStrategy('visualFamily', value)}
            onRandomize={randomizer.randomizeVisualFamily}
          />
        </PanelScreenInset>

        {showsLineageStrength && (
          <PanelScreenInset className="visual-customization-output-controls">
            <VolumeLineageStrengthControl />
          </PanelScreenInset>
        )}

        <CollapsibleSectionStack className="visual-customization-sections">
          <CollapsibleSection
            controls={[
              {
                icon: Repeat2,
                id: 'volume-visual-age-loop',
                label: 'Enable Age loop',
                pressed: state.ageLoop,
                pressedLabel: 'Disable Age loop',
                visibility: 'collapsed',
                onToggle: () => state.setAgeLoop(!state.ageLoop),
              },
              {
                content: (
                  <PhaseLengthToolbarControl
                    length={state.ageLength}
                    phaseName="Age"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onLengthChange={state.setAgeLength}
                  />
                ),
                id: 'volume-visual-age-length',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualRandomizerToolbarButton
                    layerName="Age"
                    options={AGE_LAYER_RANDOMIZER_STYLES}
                    selectedValue={randomizer.strategies.ageGradient}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onRandomize={randomizer.randomizeAgeGradient}
                    onSelect={(value) => randomizer.setRandomizerStrategy('ageGradient', value)}
                  />
                ),
                id: 'volume-visual-age-randomize',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualLayerToolbarToggle
                    enabled={state.visualLayers.age}
                    layerName="Age"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onToggle={() => state.toggleVisualLayer('age')}
                  />
                ),
                id: 'volume-visual-age-enabled',
              },
            ]}
            sectionId="volume-visual-age"
            title="Age"
          >
            <VisualRandomizerControls
              ariaLabel="Age randomizer style"
              buttonLabel="Randomize age gradient"
              options={AGE_LAYER_RANDOMIZER_STYLES}
              summary={formatLayerGradientRoll(
                randomizer.layerGradientRolls.age,
                state.ageGradientStops,
              )}
              value={randomizer.strategies.ageGradient}
              onChange={(value) => randomizer.setRandomizerStrategy('ageGradient', value)}
              onRandomize={randomizer.randomizeAgeGradient}
            />
            <VolumeVisualPaletteControls layer="age" />
            <VolumeAgeVisualControls />
          </CollapsibleSection>

          <CollapsibleSection
            controls={[
              {
                content: (
                  <VisualRandomizerToolbarButton
                    layerName="Refractory"
                    options={REFRACTORY_LAYER_RANDOMIZER_STYLES}
                    selectedValue={randomizer.strategies.refractoryGradient}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onRandomize={randomizer.randomizeRefractoryGradient}
                    onSelect={(value) => randomizer.setRandomizerStrategy('refractoryGradient', value)}
                  />
                ),
                id: 'volume-visual-refractory-randomize',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualLayerToolbarToggle
                    enabled={state.visualLayers.refractory}
                    layerName="Refractory"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onToggle={() => state.toggleVisualLayer('refractory')}
                  />
                ),
                id: 'volume-visual-refractory-enabled',
              },
            ]}
            sectionId="volume-visual-refractory"
            title="Refractory"
          >
            <VolumeRefractoryVisualControls />
          </CollapsibleSection>

          <CollapsibleSection
            controls={[
              {
                icon: Repeat2,
                id: 'volume-visual-trails-loop',
                label: 'Enable Trails loop',
                pressed: state.trailLoop,
                pressedLabel: 'Disable Trails loop',
                visibility: 'collapsed',
                onToggle: () => state.setTrailLoop(!state.trailLoop),
              },
              {
                content: (
                  <PhaseLengthToolbarControl
                    length={state.trailLength}
                    phaseName="Trails"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onLengthChange={state.setTrailLength}
                  />
                ),
                id: 'volume-visual-trails-length',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualRandomizerToolbarButton
                    layerName="Trails"
                    options={TRAIL_LAYER_RANDOMIZER_STYLES}
                    selectedValue={randomizer.strategies.trailGradient}
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onRandomize={randomizer.randomizeTrailGradient}
                    onSelect={(value) => randomizer.setRandomizerStrategy('trailGradient', value)}
                  />
                ),
                id: 'volume-visual-trails-randomize',
                visibility: 'collapsed',
              },
              {
                content: (
                  <VisualLayerToolbarToggle
                    enabled={state.visualLayers.trails}
                    layerName="Trails"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    onToggle={() => state.toggleVisualLayer('trails')}
                  />
                ),
                id: 'volume-visual-trails-enabled',
              },
            ]}
            sectionId="volume-visual-trails"
            title="Trails"
          >
            <ControlFieldRow
              label={<VolumeControlLockLabel label="Onset" target="trailOnset" />}
            >
              <ButtonGroup ariaLabel="Trails onset" sizing="content">
                <ButtonGroupToggle
                  pressed={state.trailOnset === 'at-death'}
                  onToggle={() => state.setTrailOnset('at-death')}
                >
                  At death
                </ButtonGroupToggle>
                <ButtonGroupToggle
                  pressed={state.trailOnset === 'after-refractory'}
                  onToggle={() => state.setTrailOnset('after-refractory')}
                >
                  After refractory
                </ButtonGroupToggle>
              </ButtonGroup>
            </ControlFieldRow>
            <VisualRandomizerControls
              ariaLabel="Trails randomizer style"
              buttonLabel="Randomize Trails gradient"
              options={TRAIL_LAYER_RANDOMIZER_STYLES}
              summary={formatLayerGradientRoll(
                randomizer.layerGradientRolls.trails,
                state.trailGradientStops,
              )}
              value={randomizer.strategies.trailGradient}
              onChange={(value) => randomizer.setRandomizerStrategy('trailGradient', value)}
              onRandomize={randomizer.randomizeTrailGradient}
            />
            <VolumeVisualPaletteControls layer="trails" />
            <VolumeTrailVisualControls />
          </CollapsibleSection>

          <CollapsibleSection
            controls={[
              {
                content: (
                  <ToolbarToggle
                    label="Enable cell sizing"
                    pressed={state.cellSizingEnabled}
                    pressedChildren={(
                      <Eye aria-hidden="true" strokeWidth={2.4} />
                    )}
                    pressedLabel="Disable cell sizing"
                    pressedText="On"
                    size={LAYER_HEADER_CONTROL_SIZE}
                    text="Off"
                    onToggle={() => state.setCellSizingEnabled(
                      !state.cellSizingEnabled,
                    )}
                  >
                    <EyeOff aria-hidden="true" strokeWidth={2.4} />
                  </ToolbarToggle>
                ),
                id: 'volume-visual-cell-sizing-enabled',
              },
            ]}
            lock={{
              isLocked: randomizer.locks.cellSizing,
              label: VOLUME_LOCK_LABELS.cellSizing,
              onToggle: () => randomizer.toggleRandomizerLock('cellSizing'),
            }}
            sectionId="volume-visual-cell-sizing"
            title="Cell sizing"
          >
            <VolumeCellSizingControls />
          </CollapsibleSection>

          <CollapsibleSection sectionId="volume-visual-presets" title="Presets">
            <VisualPresetList onSelectPreset={applyVolumeVisualPreset} />
          </CollapsibleSection>
        </CollapsibleSectionStack>
      </PanelScreenContent>

      <ToolbarButton
        className="age-scroll-top"
        label="Scroll to top"
        onClick={() => scrollElement?.scrollTo({ behavior: 'smooth', top: 0 })}
      >
        <ArrowUp size={18} strokeWidth={2.25} />
      </ToolbarButton>
      {scrollbar}
    </PanelScreen>
  );
}
