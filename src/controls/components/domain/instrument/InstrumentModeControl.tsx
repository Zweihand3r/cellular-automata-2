import { Box, Building2, Grid3X3 } from 'lucide-react';
import { setInstrumentViewMode, useInstrumentViewMode } from '../../../../state/useInstrumentViewMode';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import './InstrumentModeControl.css';

export function InstrumentModeControl() {
  const instrumentMode = useInstrumentViewMode();

  return (
    <ButtonGroup
      ariaLabel="Instrument mode"
      className="instrument-mode-control"
    >
      <ButtonGroupToggle
        aria-label="Use 2D instrument"
        icon={<Grid3X3 aria-hidden="true" />}
        pressed={instrumentMode === '2d'}
        onToggle={() => setInstrumentViewMode('2d')}
      >
        2D
      </ButtonGroupToggle>
      <ButtonGroupToggle
        aria-label="Use 2.5D mode"
        icon={<Building2 aria-hidden="true" />}
        pressed={instrumentMode === '2.5d'}
        onToggle={() => setInstrumentViewMode('2.5d')}
      >
        2.5D
      </ButtonGroupToggle>
      <ButtonGroupToggle
        aria-label="Use 3D instrument"
        icon={<Box aria-hidden="true" />}
        pressed={instrumentMode === '3d'}
        onToggle={() => setInstrumentViewMode('3d')}
      >
        3D
      </ButtonGroupToggle>
    </ButtonGroup>
  );
}
