import { Brush, Grid2x2X, PanelRight, Pause, Play, Shuffle, Sprout, X } from 'lucide-react';
import { useInstrumentStore } from '../state/useInstrumentStore';
import { useRandomizerStore } from '../state/useRandomizerStore';
import { useUiStore } from '../state/useUiStore';
import { IconButton } from './components/IconButton';
import { ToggleIconButton } from './components/ToggleIconButton';

type PanelToolbarProps = {
  isDocked: boolean;
  onClose: () => void;
};

export function PanelToolbar({ isDocked, onClose }: PanelToolbarProps) {
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const togglePlaying = useInstrumentStore((state) => state.togglePlaying);
  const rerollSeed = useInstrumentStore((state) => state.rerollSeed);
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const brushEnabled = useInstrumentStore((state) => state.brushEnabled);
  const toggleBrush = useInstrumentStore((state) => state.toggleBrush);
  const clearCanvas = useInstrumentStore((state) => state.clearCanvas);
  const toggleControlPanelDocked = useUiStore((state) => state.toggleControlPanelDocked);
  const PlayStateIcon = isPlaying ? Pause : Play;

  return (
    <div className="panel-toolbar" aria-label="Panel actions">
      <div className="panel-toolbar-cluster">
        <div className="toolbar-button-slot">
          <IconButton
            label={isPlaying ? 'Pause simulation' : 'Play simulation'}
            onClick={togglePlaying}
          >
            <PlayStateIcon size={18} strokeWidth={2.25} />
          </IconButton>
        </div>

        <div className="toolbar-button-slot">
          <IconButton
            label="Randomize instrument"
            onClick={randomizeInstrument}
          >
            <Shuffle size={18} strokeWidth={2.25} />
          </IconButton>
        </div>

        <div className="toolbar-button-slot">
          <IconButton
            label="Re-seed canvas"
            onClick={rerollSeed}
          >
            <Sprout size={18} strokeWidth={2.25} />
          </IconButton>
        </div>

        <div className="toolbar-button-slot">
          <IconButton
            ariaPressed={brushEnabled}
            className={`toggle-icon-button ${brushEnabled ? 'is-pressed' : ''}`}
            label={brushEnabled ? 'Disable brush' : 'Enable brush'}
            onClick={toggleBrush}
          >
            <Brush size={18} strokeWidth={2.25} />
          </IconButton>
        </div>

        <div className="toolbar-button-slot">
          <IconButton
            label="Clear canvas"
            onClick={clearCanvas}
          >
            <Grid2x2X size={18} strokeWidth={2.25} />
          </IconButton>
        </div>
      </div>

      <div className="panel-toolbar-cluster">
        <div className="toolbar-button-slot">
          <ToggleIconButton
            label="Dock controls"
            pressed={isDocked}
            pressedLabel="Undock controls"
            size={34}
            onToggle={toggleControlPanelDocked}
          >
            <PanelRight size={18} strokeWidth={2.25} />
          </ToggleIconButton>
        </div>

        <div className="toolbar-button-slot">
          <IconButton
            disabled={isDocked}
            label={isDocked ? 'Undock controls before closing' : 'Close controls'}
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.25} />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
