import { CELL_SIZE_OPTIONS } from '../../../../constants/options';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { ControlRow } from '../../layout/ControlRow';
import { Slider } from '../../ui/Slider';

export function CellSizeControl() {
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const setCellSize = useInstrumentStore((state) => state.setCellSize);

  return (
    <ControlRow as="label">
      <span>Cell size</span>
      <Slider
        aria-label="Cell size"
        min="0"
        max={CELL_SIZE_OPTIONS.length - 1}
        step="1"
        value={CELL_SIZE_OPTIONS.indexOf(cellSize)}
        onChange={(event) => {
          setCellSize(CELL_SIZE_OPTIONS[Number(event.currentTarget.value)]);
        }}
      />
      <output>{cellSize}px</output>
    </ControlRow>
  );
}
