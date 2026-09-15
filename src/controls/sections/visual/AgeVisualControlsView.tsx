import type { ReactNode } from 'react';
import {
  MAX_PHASE_LENGTH_STEPS,
  type AgeGradientStop,
  type GradientDistributionPresetId,
} from '../../../constants/visualPresets';
import type { GradientStopsUpdater } from '../../../utilities/gradientUtils';
import { Switch } from '../../components/ui/Switch';
import { CompactGradientSummary } from './CompactGradientSummary';
import { CompactPhaseTimingControl } from './CompactPhaseTimingControl';
import { GradientStopEditor } from './GradientStopEditor';
import { PhaseLengthControl } from './PhaseLengthControl';

export type AgeVisualControlsViewProps = {
  addStop: () => void;
  applyDistributionPreset: (
    presetId: GradientDistributionPresetId,
  ) => void;
  length: number;
  lengthLockControl?: ReactNode;
  loop: boolean;
  loopLockControl?: ReactNode;
  onCustomizeOpen?: () => void;
  randomizeStopColors: () => void;
  removeStop: (index: number) => void;
  setLength: (length: number) => void;
  setLoop: (loop: boolean) => void;
  stops: AgeGradientStop[];
  updateStop: (
    index: number,
    stop: Partial<AgeGradientStop>,
  ) => void;
  updateStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
  variant?: 'compact' | 'editor';
};

export function AgeVisualControlsView({
  addStop,
  applyDistributionPreset,
  length,
  lengthLockControl,
  loop,
  loopLockControl,
  onCustomizeOpen,
  randomizeStopColors,
  removeStop,
  setLength,
  setLoop,
  stops,
  updateStop,
  updateStops,
  variant = 'editor',
}: AgeVisualControlsViewProps) {
  if (variant === 'compact') {
    return (
      <CompactGradientSummary
        detail={(
          <CompactPhaseTimingControl
            length={length}
            loop={loop}
            phaseName="Age"
            stopCount={stops.length}
            onLengthChange={setLength}
            onLoopChange={setLoop}
          />
        )}
        stops={stops}
        title="Age gradient"
        onCustomize={onCustomizeOpen}
      />
    );
  }

  return (
    <>
      <Switch
        ariaLabel="Age loop"
        checked={loop}
        label="Loop"
        lockControl={loopLockControl}
        onChange={setLoop}
      />

      <PhaseLengthControl
        ariaLabel="Age length"
        label="Length"
        lockControl={lengthLockControl}
        max={MAX_PHASE_LENGTH_STEPS}
        value={length}
        onChange={setLength}
      />

      <GradientStopEditor
        addStop={addStop}
        applyDistributionPreset={applyDistributionPreset}
        gradientAriaLabel="Age gradient"
        randomizeStopColors={randomizeStopColors}
        removeStop={removeStop}
        stops={stops}
        title="Gradient stops"
        updateStop={updateStop}
        updateStops={updateStops}
      />
    </>
  );
}
