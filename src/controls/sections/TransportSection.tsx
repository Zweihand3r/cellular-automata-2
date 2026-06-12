export type TransportSectionProps = {
  isPlaying: boolean;
  speed: number;
  onPlayToggle: () => void;
  onRandomize: () => void;
  onSpeedChange: (speed: number) => void;
};

export function TransportSection({
  isPlaying,
  speed,
  onPlayToggle,
  onRandomize,
  onSpeedChange,
}: TransportSectionProps) {
  return (
    <div className="control-group">
      <h2>Transport</h2>
      <div className="transport-actions">
        <button type="button" className="primary-action" onClick={onPlayToggle}>
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="secondary-action" onClick={onRandomize}>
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
          onChange={(event) => onSpeedChange(Number(event.currentTarget.value))}
        />
        <output>{speed} steps/s</output>
      </label>
    </div>
  );
}
