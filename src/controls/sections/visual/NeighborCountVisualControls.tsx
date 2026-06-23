import { type NeighborCountTarget } from '../../../constants/visualPresets';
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
  const neighborGradientStops = useInstrumentStore((state) => state.neighborGradientStops);
  const addNeighborGradientStop = useInstrumentStore((state) => state.addNeighborGradientStop);
  const neighborAliveColor = useInstrumentStore((state) => state.neighborAliveColor);
  const neighborCountTarget = useInstrumentStore((state) => state.neighborCountTarget);
  const applyNeighborGradientTimingPreset = useInstrumentStore(
    (state) => state.applyNeighborGradientTimingPreset,
  );
  const randomizeNeighborGradientStopColors = useInstrumentStore(
    (state) => state.randomizeNeighborGradientStopColors,
  );
  const removeNeighborGradientStop = useInstrumentStore(
    (state) => state.removeNeighborGradientStop,
  );
  const setNeighborAliveColor = useInstrumentStore((state) => state.setNeighborAliveColor);
  const setNeighborCountTarget = useInstrumentStore((state) => state.setNeighborCountTarget);
  const updateNeighborGradientStop = useInstrumentStore(
    (state) => state.updateNeighborGradientStop,
  );
  const targetLabel = neighborCountTarget === 'alive' ? 'live cells' : 'dead cells';

  if (variant === 'compact') {
    return (
      <div className="age-preset-compact">
        <div className="age-preset-entry">
          <div className="age-preset-summary">
            <div>
              <span>Neighbor gradient</span>
              <span>
                {neighborGradientStops.length} stops / {targetLabel}
              </span>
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
        <GradientPreview stops={neighborGradientStops} />
      </div>
    );
  }

  return (
    <>
      <label className="select-row">
        <span>Shade cells</span>
        <select
          className="visual-select"
          value={neighborCountTarget}
          onChange={(event) =>
            setNeighborCountTarget(event.currentTarget.value as NeighborCountTarget)
          }
        >
          <option value="alive">Live cells</option>
          <option value="dead">Dead cells</option>
        </select>
      </label>

      {neighborCountTarget === 'dead' && (
        <label className="color-row">
          <span>Alive color</span>
          <input
            type="color"
            value={neighborAliveColor}
            onChange={(event) => setNeighborAliveColor(event.currentTarget.value)}
          />
        </label>
      )}

      <GradientStopEditor
        addStop={addNeighborGradientStop}
        applyTimingPreset={applyNeighborGradientTimingPreset}
        colorRandomizeLabel="Randomize neighbor stop colors"
        randomizeStopColors={randomizeNeighborGradientStopColors}
        removeStop={removeNeighborGradientStop}
        stops={neighborGradientStops}
        title="Neighbor stops"
        updateStop={updateNeighborGradientStop}
      />
    </>
  );
}
