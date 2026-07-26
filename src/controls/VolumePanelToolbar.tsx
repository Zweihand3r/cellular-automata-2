import {
  Grid3X3,
  PanelRight,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { useInstrumentModeStore } from '../state/useInstrumentModeStore';
import { useUiStore } from '../state/useUiStore';
import { useVolumeInstrumentStore } from '../state/useVolumeInstrumentStore';
import { ToolbarButton } from './components/ToolbarButton';
import { ToolbarToggle } from './components/ToolbarToggle';
import './PanelToolbar.css';

type VolumePanelToolbarProps = {
  isDocked: boolean;
  onClose: () => void;
};

export function VolumePanelToolbar({
  isDocked,
  onClose,
}: VolumePanelToolbarProps) {
  const randomizeSeed = useVolumeInstrumentStore(
    (state) => state.randomizeSeed,
  );
  const resetCamera = useVolumeInstrumentStore((state) => state.resetCamera);
  const setInstrumentMode = useInstrumentModeStore(
    (state) => state.setInstrumentMode,
  );
  const toggleControlPanelDocked = useUiStore(
    (state) => state.toggleControlPanelDocked,
  );

  return (
    <div
      aria-label="3D panel actions"
      className="panel-toolbar"
      role="group"
    >
      <div className="panel-toolbar-cluster">
        <div className="toolbar-button-slot">
          <ToolbarButton
            label="Regenerate static voxel state"
            onClick={randomizeSeed}
          >
            <RefreshCw size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton label="Reset volume camera" onClick={resetCamera}>
            <RotateCcw size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>
      </div>

      <div className="panel-toolbar-cluster">
        <div className="toolbar-button-slot">
          <ToolbarButton
            label="Return to 2D instrument"
            onClick={() => setInstrumentMode('2d')}
          >
            <Grid3X3 size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarToggle
            label="Dock controls"
            pressed={isDocked}
            pressedLabel="Undock controls"
            onToggle={toggleControlPanelDocked}
          >
            <PanelRight size={18} strokeWidth={2.25} />
          </ToolbarToggle>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton
            disabled={isDocked}
            label={isDocked ? 'Undock controls before closing' : 'Close controls'}
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>
      </div>
    </div>
  );
}
