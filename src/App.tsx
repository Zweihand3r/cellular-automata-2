import { useCallback, useState } from 'react';
import { AutomataCanvas } from './app/AutomataCanvas';
import {
  DEFAULT_CELL_SIZE,
  DEFAULT_IS_PLAYING,
  DEFAULT_SPEED_STEPS_PER_SECOND,
  DEFAULT_WRAP_GRID,
} from './constants/defaults';
import { ControlPanel } from './controls/ControlPanel';
import type { GridMetrics } from './simulation/engine/AutomataEngine';
import './App.css';

const initialGridMetrics: GridMetrics = {
  columns: 0,
  rows: 0,
  cellSize: DEFAULT_CELL_SIZE,
};

function App() {
  const [isPlaying, setIsPlaying] = useState(DEFAULT_IS_PLAYING);
  const [isControlsOpen, setIsControlsOpen] = useState(false);
  const [speed, setSpeed] = useState(DEFAULT_SPEED_STEPS_PER_SECOND);
  const [resetToken, setResetToken] = useState(0);
  const [cellSize, setCellSize] = useState(DEFAULT_CELL_SIZE);
  const [wrapGrid, setWrapGrid] = useState(DEFAULT_WRAP_GRID);
  const [gridMetrics, setGridMetrics] = useState(initialGridMetrics);
  const handleGridMetricsChange = useCallback((nextMetrics: GridMetrics) => {
    setGridMetrics((currentMetrics) => {
      if (
        currentMetrics.columns === nextMetrics.columns &&
        currentMetrics.rows === nextMetrics.rows &&
        currentMetrics.cellSize === nextMetrics.cellSize
      ) {
        return currentMetrics;
      }

      return nextMetrics;
    });
  }, []);

  return (
    <main className="instrument-shell">
      <section className="canvas-stage" aria-label="Living cellular automata canvas">
        <AutomataCanvas
          cellSize={cellSize}
          isPlaying={isPlaying}
          onGridMetricsChange={handleGridMetricsChange}
          resetToken={resetToken}
          speed={speed}
          wrapGrid={wrapGrid}
        />
      </section>

      <button
        type="button"
        className="controls-toggle"
        aria-expanded={isControlsOpen}
        aria-controls="transport-panel"
        aria-label="Open controls"
        onClick={() => setIsControlsOpen(true)}
      />

      {isControlsOpen && (
        <ControlPanel
          cellSize={cellSize}
          gridMetrics={gridMetrics}
          isPlaying={isPlaying}
          onCellSizeChange={setCellSize}
          onClose={() => setIsControlsOpen(false)}
          onPlayToggle={() => setIsPlaying((playing) => !playing)}
          onRandomize={() => setResetToken((token) => token + 1)}
          onSpeedChange={setSpeed}
          onWrapGridChange={setWrapGrid}
          speed={speed}
          wrapGrid={wrapGrid}
        />
      )}
    </main>
  );
}

export default App;
