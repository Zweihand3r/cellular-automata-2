import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  getVolumeRefractoryStateCount,
} from '../../simulation/volume/rules/volumeRule';
import { ControlOverrideNote } from '../components/layout/ControlOverrideNote';
import { CompactGradientSummary } from '../sections/visual/CompactGradientSummary';
import { GradientStopEditor } from '../sections/visual/GradientStopEditor';
import { VolumeRuleStateCountControl } from './VolumeRuleStateCountControl';

export function VolumeRefractoryVisualControls({
  onCustomizeOpen,
  variant = 'editor',
}: {
  onCustomizeOpen?: () => void;
  variant?: 'compact' | 'editor';
}) {
  const stateCount = useVolumeInstrumentStore(
    (state) => state.stateCount,
  );
  const stops = useVolumeInstrumentStore(
    (state) => state.refractoryGradientStops,
  );
  const addStop = useVolumeInstrumentStore(
    (state) => state.addRefractoryGradientStop,
  );
  const applyDistributionPreset = useVolumeInstrumentStore(
    (state) => state.applyRefractoryGradientDistributionPreset,
  );
  const removeStop = useVolumeInstrumentStore(
    (state) => state.removeRefractoryGradientStop,
  );
  const updateStop = useVolumeInstrumentStore(
    (state) => state.updateRefractoryGradientStop,
  );
  const updateStops = useVolumeInstrumentStore(
    (state) => state.updateRefractoryGradientStops,
  );
  const randomizeStopColors = useVolumeRandomizerStore(
    (state) => state.randomizeRefractoryGradientStopColors,
  );
  const refractoryStateCount = getVolumeRefractoryStateCount(stateCount);
  const detail = formatRefractorySummary(
    stateCount,
    stops.length,
  );

  if (variant === 'compact') {
    return (
      <>
        <CompactGradientSummary
          detail={detail}
          stops={stops}
          title="Refractory gradient"
          onCustomize={onCustomizeOpen}
        />
        {refractoryStateCount === 0 && <RefractoryUnavailableNote />}
      </>
    );
  }

  return (
    <>
      {refractoryStateCount === 0 && <RefractoryUnavailableNote />}

      <VolumeRuleStateCountControl />

      <GradientStopEditor
        addStop={addStop}
        applyTimingPreset={applyDistributionPreset}
        randomizeStopColors={randomizeStopColors}
        removeStop={removeStop}
        stops={stops}
        title="Refractory stops"
        updateStop={updateStop}
        updateStops={updateStops}
      />
    </>
  );
}

function RefractoryUnavailableNote() {
  return (
    <ControlOverrideNote>
      This gradient becomes visible with C3+.
    </ControlOverrideNote>
  );
}

function formatRefractorySummary(
  stateCount: number,
  stopCount: number,
) {
  const refractoryStateCount = getVolumeRefractoryStateCount(stateCount);

  if (refractoryStateCount === 0) {
    return `C${stateCount} · no refractory states`;
  }

  return `C${stateCount} · ${refractoryStateCount} ${
    refractoryStateCount === 1 ? 'state' : 'states'
  } · ${stopCount} stops`;
}
