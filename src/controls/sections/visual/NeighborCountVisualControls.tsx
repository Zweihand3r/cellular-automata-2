import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { GradientPreview, GradientStopEditor } from './GradientStopEditor';

export type NeighborCountVisualControlsProps = {
  onCustomizeOpen?: () => void;
  variant?: 'compact' | 'editor';
};

export function NeighborCountVisualControls({
  onCustomizeOpen,
  variant = 'editor',
}: NeighborCountVisualControlsProps) {
  const ageGradientStops = useInstrumentStore((state) => state.ageGradientStops);
  const addAgeGradientStop = useInstrumentStore((state) => state.addAgeGradientStop);
  const applyNeighborGradientTimingPreset = useInstrumentStore(
    (state) => state.applyNeighborGradientTimingPreset,
  );
  const randomizeNeighborGradientStopColors = useInstrumentStore(
    (state) => state.randomizeNeighborGradientStopColors,
  );
  const removeAgeGradientStop = useInstrumentStore((state) => state.removeAgeGradientStop);
  const updateAgeGradientStop = useInstrumentStore((state) => state.updateAgeGradientStop);

  if (variant === 'compact') {
    return (
      <div className="age-preset-compact">
        <div className="age-preset-entry">
          <div className="age-preset-summary">
            <div>
              <span>Neighbor gradient</span>
              <span>{ageGradientStops.length} stops / live cells only</span>
            </div>
            <button
              type="button"
              className="secondary-action"
              onClick={onCustomizeOpen}
            >
              Customize
            </button>
          </div>
        </div>
        <GradientPreview stops={ageGradientStops} />
      </div>
    );
  }

  return (
    <GradientStopEditor
      addStop={addAgeGradientStop}
      applyTimingPreset={applyNeighborGradientTimingPreset}
      colorRandomizeLabel="Randomize neighbor stop colors"
      randomizeStopColors={randomizeNeighborGradientStopColors}
      removeStop={removeAgeGradientStop}
      stops={ageGradientStops}
      title="Neighbor stops"
      updateStop={updateAgeGradientStop}
    />
  );
}
