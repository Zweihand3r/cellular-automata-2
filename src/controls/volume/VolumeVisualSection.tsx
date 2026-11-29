import { useShallow } from 'zustand/react/shallow';
import { EyeOff } from 'lucide-react';
import { getVisualCompositionId } from '../../constants/visualCompositions';
import { applyVolumeVisualPreset } from '../../state/applyVolumeVisualPreset';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { areAnyCellColorsVisible } from '../../visual/livingCellColors';
import {
  AGE_LAYER_RANDOMIZER_STYLES,
  REFRACTORY_LAYER_RANDOMIZER_STYLES,
  TRAIL_LAYER_RANDOMIZER_STYLES,
} from '../../visual/visualLayerRandomizerContract';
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
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { StatusIcon } from '../components/ui/StatusIcon';
import { CompactGradientSummary } from '../sections/visual/CompactGradientSummary';
import { CompactCellSizingSummaryView } from '../sections/visual/CompactCellSizingSummaryView';
import { CompactPhaseTimingControl } from '../sections/visual/CompactPhaseTimingControl';
import { RefractoryStateSummary } from '../sections/visual/RefractoryStateSummary';
import { VolumeClayNote } from './VolumeClayNote';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';
import { VolumeMonoVisualControls } from './VolumeMonoVisualControls';
import { VolumeVisualPaletteSwatches } from './VolumeVisualPaletteControls';

const HEADER_ACTION_SIZE = 26;

export function VolumeVisualSection({
  onVisualCustomizationOpen,
}: {
  onVisualCustomizationOpen: () => void;
}) {
  // Only the fields used here, so unrelated Volume edits skip this subtree.
  const state = useVolumeInstrumentStore(useShallow((store) => ({
    ageGradientStops: store.ageGradientStops,
    ageLength: store.ageLength,
    ageLoop: store.ageLoop,
    applyVisualComposition: store.applyVisualComposition,
    backgroundColor: store.backgroundColor,
    cellSizing: store.cellSizing,
    cellSizingEnabled: store.cellSizingEnabled,
    monoColorEnabled: store.monoColorEnabled,
    refractoryGradientStops: store.refractoryGradientStops,
    setAgeLength: store.setAgeLength,
    setAgeLoop: store.setAgeLoop,
    setBackgroundColor: store.setBackgroundColor,
    setCellSizingEnabled: store.setCellSizingEnabled,
    setCellSizingMode: store.setCellSizingMode,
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
    locks: store.locks,
    randomizeAgeGradient: store.randomizeAgeGradient,
    randomizeRefractoryGradient: store.randomizeRefractoryGradient,
    randomizeTrailGradient: store.randomizeTrailGradient,
    randomizeVisualFamily: store.randomizeVisualFamily,
    randomizeVisualSection: store.randomizeVisualSection,
    setRandomizerStrategy: store.setRandomizerStrategy,
    strategies: store.strategies,
    toggleRandomizerLock: store.toggleRandomizerLock,
  })));
  const noCellColorsVisible = !areAnyCellColorsVisible(state);
  const compositionId = getVisualCompositionId(state.visualLayers);
  const toggleTrailsOnset = () => state.setTrailOnset(
    state.trailOnset === 'at-death' ? 'after-refractory' : 'at-death',
  );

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
              visualLayers={state.visualLayers}
              onToggle={state.toggleVisualLayer}
            />
          ),
          id: 'volume-visual-layers',
          visibility: 'collapsed',
        },
        {
          content: (
            <VisualPresetToolbarMenu
              size={HEADER_ACTION_SIZE}
              onSelectPreset={applyVolumeVisualPreset}
            />
          ),
          id: 'volume-visual-presets',
          visibility: 'collapsed',
        },
      ]}
      sectionId="volume-visual"
      randomize={{ label: 'Randomize visual', onClick: randomizer.randomizeVisualSection }}
      lock={{
        isLocked: randomizer.locks.visual,
        label: 'Visual randomizer',
        onToggle: () => randomizer.toggleRandomizerLock('visual'),
      }}
      titleContextAction={{
        label: 'Open visual editor',
        onClick: onVisualCustomizationOpen,
      }}
      title="Visual"
    >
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

      <VisualFamilyActionRow
        value={randomizer.strategies.visualFamily}
        onChange={(value) => randomizer.setRandomizerStrategy('visualFamily', value)}
        onEditorOpen={onVisualCustomizationOpen}
        onRandomize={randomizer.randomizeVisualFamily}
        presetMenu={<VisualPresetMenu onSelectPreset={applyVolumeVisualPreset} />}
      />

      <CompactGradientSummary
        actions={(
          <>
            <VolumeVisualPaletteSwatches layer="age" layout="grid" />
            <VisualRandomizerButton
              layerName="Age"
              options={AGE_LAYER_RANDOMIZER_STYLES}
              selectedValue={randomizer.strategies.ageGradient}
              onRandomize={randomizer.randomizeAgeGradient}
              onSelect={(value) => randomizer.setRandomizerStrategy('ageGradient', value)}
            />
            <VisualLayerButtonToggle
              enabled={state.visualLayers.age}
              layerName="Age"
              onToggle={() => state.toggleVisualLayer('age')}
            />
          </>
        )}
        detail={(
          <CompactPhaseTimingControl
            length={state.ageLength}
            loop={state.ageLoop}
            phaseName="Age"
            onLengthChange={state.setAgeLength}
            onLoopChange={state.setAgeLoop}
          />
        )}
        inactive={!state.visualLayers.age}
        stops={state.ageGradientStops}
        title="Age"
      />

      <CompactGradientSummary
        actions={(
          <>
            <VisualRandomizerButton
              layerName="Refractory"
              options={REFRACTORY_LAYER_RANDOMIZER_STYLES}
              selectedValue={randomizer.strategies.refractoryGradient}
              onRandomize={randomizer.randomizeRefractoryGradient}
              onSelect={(value) => randomizer.setRandomizerStrategy('refractoryGradient', value)}
            />
            <VisualLayerButtonToggle
              enabled={state.visualLayers.refractory}
              layerName="Refractory"
              onToggle={() => state.toggleVisualLayer('refractory')}
            />
          </>
        )}
        detail={<RefractoryStateSummary stateCount={state.stateCount} />}
        inactive={!state.visualLayers.refractory}
        stops={state.refractoryGradientStops}
        title="Refractory"
      />

      <CompactGradientSummary
        actions={(
          <>
            <VolumeVisualPaletteSwatches layer="trails" layout="grid" />
            <VisualRandomizerButton
              layerName="Trails"
              options={TRAIL_LAYER_RANDOMIZER_STYLES}
              selectedValue={randomizer.strategies.trailGradient}
              onRandomize={randomizer.randomizeTrailGradient}
              onSelect={(value) => randomizer.setRandomizerStrategy('trailGradient', value)}
            />
            <VisualLayerButtonToggle
              enabled={state.visualLayers.trails}
              layerName="Trails"
              onToggle={() => state.toggleVisualLayer('trails')}
            />
          </>
        )}
        detail={(
          <CompactPhaseTimingControl
            length={state.trailLength}
            loop={state.trailLoop}
            phaseName="Trails"
            trailOnset={state.trailOnset}
            onLengthChange={state.setTrailLength}
            onLoopChange={state.setTrailLoop}
            onTrailOnsetToggle={toggleTrailsOnset}
          />
        )}
        inactive={!state.visualLayers.trails}
        stops={state.trailGradientStops}
        title="Trails"
      />

      <CompactCellSizingSummaryView
        cellSizing={state.cellSizing}
        enabled={state.cellSizingEnabled}
        onEnabledChange={state.setCellSizingEnabled}
        onModeChange={state.setCellSizingMode}
      />
    </CollapsibleSection>
  );
}
