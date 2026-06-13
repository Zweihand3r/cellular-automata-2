import { Gauge } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { SectionHeading } from '../components/SectionHeading';

export function TransportSection() {
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const speed = useInstrumentStore((state) => state.speed);
  const togglePlaying = useInstrumentStore((state) => state.togglePlaying);
  const randomize = useInstrumentStore((state) => state.randomize);
  const setSpeed = useInstrumentStore((state) => state.setSpeed);

  return (
    <div className="control-group">
      <SectionHeading icon={Gauge}>Transport</SectionHeading>
      <div className="transport-actions">
        <button type="button" className="primary-action" onClick={togglePlaying}>
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="secondary-action" onClick={randomize}>
          Randomize
        </button>
      </div>

      <label className="control-row">
        <span>Speed</span>
        <input
          type="range"
          min="1"
          max="60"
          value={speed}
          onChange={(event) => setSpeed(Number(event.currentTarget.value))}
        />
        <output>{speed} steps/s</output>
      </label>
    </div>
  );
}
