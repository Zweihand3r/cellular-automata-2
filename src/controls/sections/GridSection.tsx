import { Grid3x3 } from 'lucide-react';
import { CELL_SIZE_OPTIONS } from '../../constants/options';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { IconCheckbox } from '../components/IconCheckbox';
import { SectionHeading } from '../components/SectionHeading';

export function GridSection() {
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const setCellSize = useInstrumentStore((state) => state.setCellSize);
  const setWrapGrid = useInstrumentStore((state) => state.setWrapGrid);

  return (
    <div className="control-group">
      <SectionHeading icon={Grid3x3}>Grid</SectionHeading>
      <label className="control-row">
        <span>Cell size</span>
        <input
          type="range"
          min="0"
          max={CELL_SIZE_OPTIONS.length - 1}
          step="1"
          value={CELL_SIZE_OPTIONS.indexOf(cellSize)}
          onChange={(event) => {
            setCellSize(CELL_SIZE_OPTIONS[Number(event.currentTarget.value)]);
          }}
        />
        <output>{cellSize}px</output>
      </label>
      <div className="grid-readout" aria-label="Current grid dimensions">
        {gridMetrics.columns} x {gridMetrics.rows} cells
      </div>
      <IconCheckbox
        checked={wrapGrid}
        label="Wrap grid"
        onChange={setWrapGrid}
      />
    </div>
  );
}
