import type { GridMetrics } from '../simulation/engine/AutomataEngine';

export type ControlPanelProps = {
  isPlaying: boolean;
  speed: number;
  cellSize: number;
  wrapGrid: boolean;
  gridMetrics: GridMetrics;
  onClose: () => void;
  onPlayToggle: () => void;
  onRandomize: () => void;
  onSpeedChange: (speed: number) => void;
  onCellSizeChange: (cellSize: number) => void;
  onWrapGridChange: (wrapGrid: boolean) => void;
};

const cellSizeOptions = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24];

export function ControlPanel({
  isPlaying,
  speed,
  cellSize,
  wrapGrid,
  gridMetrics,
  onClose,
  onPlayToggle,
  onRandomize,
  onSpeedChange,
  onCellSizeChange,
  onWrapGridChange,
}: ControlPanelProps) {
  return (
    <section id="transport-panel" className="control-panel" aria-label="Instrument controls">
      <div className="control-panel-title">
        <span>Living Canvas</span>
        <span className="control-panel-meta">Conway / shader pass</span>
      </div>

      <button type="button" className="panel-close" aria-label="Close controls" onClick={onClose} />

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

      <div className="control-group">
        <h2>Grid</h2>
        <label className="control-row">
          <span>Cell size</span>
          <input
            type="range"
            min="0"
            max={cellSizeOptions.length - 1}
            step="1"
            value={cellSizeOptions.indexOf(cellSize)}
            onChange={(event) => {
              onCellSizeChange(cellSizeOptions[Number(event.currentTarget.value)]);
            }}
          />
          <output>{cellSize}px</output>
        </label>
        <div className="grid-readout" aria-label="Current grid dimensions">
          {gridMetrics.columns} x {gridMetrics.rows} cells
        </div>
        <label className="toggle-row">
          <span>Wrap grid</span>
          <input
            type="checkbox"
            checked={wrapGrid}
            onChange={(event) => onWrapGridChange(event.currentTarget.checked)}
          />
        </label>
      </div>
    </section>
  );
}
