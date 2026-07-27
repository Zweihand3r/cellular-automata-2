import { Box, Grid3X3 } from 'lucide-react';
import { useInstrumentModeStore } from '../../../../state/useInstrumentModeStore';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import './InstrumentModeControl.css';

export function InstrumentModeControl() {
  const instrumentMode = useInstrumentModeStore(
    (state) => state.instrumentMode,
  );
  const setInstrumentMode = useInstrumentModeStore(
    (state) => state.setInstrumentMode,
  );

  return (
    <ButtonGroup
      ariaLabel="Instrument mode"
      className="instrument-mode-control"
    >
      <ButtonGroupToggle
        aria-label="Use 2D instrument"
        icon={<Grid3X3 aria-hidden="true" />}
        pressed={instrumentMode === '2d'}
        onToggle={() => setInstrumentMode('2d')}
      >
        2D
      </ButtonGroupToggle>
      <ButtonGroupToggle
        aria-label="Use 3D instrument"
        icon={<Box aria-hidden="true" />}
        pressed={instrumentMode === '3d'}
        onToggle={() => setInstrumentMode('3d')}
      >
        3D
      </ButtonGroupToggle>
    </ButtonGroup>
  );
}
