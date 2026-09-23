import {
  MAX_CELL_SIZE,
  MIN_CELL_SIZE,
} from '../../../../constants/options';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { usePauseSimulationInteraction } from '../../../hooks/usePauseSimulationInteraction';
import { ControlRow } from '../../layout/ControlRow';
import { Slider } from '../../ui/Slider';

export function CellSizeControl() {
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const setCellSize = useInstrumentStore((state) => state.setCellSize);
  const { beginInteraction, endInteraction } = usePauseSimulationInteraction();

  const updateCellSize = (nextCellSize: number) => {
    beginInteraction();
    setCellSize(nextCellSize);
  };

  return (
    <ControlRow>
      <span>Cell size</span>
      <Slider
        aria-label="Cell size"
        min={MIN_CELL_SIZE}
        max={MAX_CELL_SIZE}
        step={1}
        value={cellSize}
        valueInput={{
          ariaLabel: 'Cell size value',
          onBlur: endInteraction,
          onChange: updateCellSize,
          onInteractionEnd: endInteraction,
          onInteractionStart: beginInteraction,
          suffix: 'px',
        }}
        onBlur={endInteraction}
        onKeyUp={endInteraction}
        onPointerCancel={endInteraction}
        onPointerDown={beginInteraction}
        onPointerUp={endInteraction}
      />
    </ControlRow>
  );
}
