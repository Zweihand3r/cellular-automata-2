import { Shuffle } from 'lucide-react';
import { useInstrumentStore } from '../../../state/useInstrumentStore';

const EVENT_COLOR_LABELS = ['Birth', 'Alive', 'Death', 'Dead'];

export function EventVisualControls() {
  const eventGradientStops = useInstrumentStore((state) => state.eventGradientStops);
  const randomizeEventGradientStopColors = useInstrumentStore(
    (state) => state.randomizeEventGradientStopColors,
  );
  const updateEventGradientStop = useInstrumentStore((state) => state.updateEventGradientStop);

  return (
    <div className="event-color-controls">
      <div className="event-color-grid">
        {eventGradientStops.map((stop, index) => (
          <label className="event-color-row" key={`event-color-${index}`}>
            <span>{EVENT_COLOR_LABELS[index] ?? `Color ${index + 1}`}</span>
            <input
              type="color"
              value={stop.color}
              onChange={(event) =>
                updateEventGradientStop(index, { color: event.currentTarget.value })
              }
            />
          </label>
        ))}
      </div>

      <button
        type="button"
        className="icon-button event-randomize"
        aria-label="Randomize event colors"
        data-tooltip="Randomize event colors"
        title="Randomize event colors"
        onClick={randomizeEventGradientStopColors}
      >
        <Shuffle size={17} strokeWidth={2.25} />
      </button>
    </div>
  );
}
