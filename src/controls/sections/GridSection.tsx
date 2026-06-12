import { CELL_SIZE_OPTIONS } from '../../constants/options';
import type { GridMetrics } from '../../simulation/engine/AutomataEngine';

export type GridSectionProps = {
  cellSize: number;
  wrapGrid: boolean;
  gridMetrics: GridMetrics;
  onCellSizeChange: (cellSize: number) => void;
  onWrapGridChange: (wrapGrid: boolean) => void;
};

export function GridSection({
  cellSize,
  wrapGrid,
  gridMetrics,
  onCellSizeChange,
  onWrapGridChange,
}: GridSectionProps) {
  return (
    <div className="control-group">
      <h2>Grid</h2>
      <label className="control-row">
        <span>Cell size</span>
        <input
          type="range"
          min="0"
          max={CELL_SIZE_OPTIONS.length - 1}
          step="1"
          value={CELL_SIZE_OPTIONS.indexOf(cellSize)}
          onChange={(event) => {
            onCellSizeChange(CELL_SIZE_OPTIONS[Number(event.currentTarget.value)]);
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
  );
}
