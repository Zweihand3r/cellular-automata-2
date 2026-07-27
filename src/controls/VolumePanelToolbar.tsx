import {
  Grid2x2X,
  Grid3X3,
  PanelRight,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sprout,
  StepForward,
  X,
} from 'lucide-react';
import { isVolumeSeedStochastic } from '../simulation/volume/seeding/volumeSeedPatterns';
import { useInstrumentModeStore } from '../state/useInstrumentModeStore';
import { useUiStore } from '../state/useUiStore';
import { useVolumeInstrumentStore } from '../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../state/useVolumeRandomizerStore';
import { ToolbarButton } from './components/ui/ToolbarButton';
import { ToolbarToggle } from './components/ui/ToolbarToggle';
import './PanelToolbar.css';

type VolumePanelToolbarProps = {
  isDocked: boolean;
  onClose: () => void;
};

export function VolumePanelToolbar({
  isDocked,
  onClose,
}: VolumePanelToolbarProps) {
  const isPlaying = useVolumeInstrumentStore((state) => state.isPlaying);
  const seedPatternId = useVolumeInstrumentStore(
    (state) => state.seedPatternId,
  );
  const seedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.seedAgeStampMode,
  );
  const applySeed = useVolumeInstrumentStore((state) => state.applySeed);
  const clearVolume = useVolumeInstrumentStore(
    (state) => state.clearVolume,
  );
  const reseedVolume = useVolumeInstrumentStore(
    (state) => state.reseedVolume,
  );
  const resetCamera = useVolumeInstrumentStore((state) => state.resetCamera);
  const stepOnce = useVolumeInstrumentStore((state) => state.stepOnce);
  const togglePlaying = useVolumeInstrumentStore(
    (state) => state.togglePlaying,
  );
  const randomizeInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeInstrument,
  );
  const setInstrumentMode = useInstrumentModeStore(
    (state) => state.setInstrumentMode,
  );
  const toggleControlPanelDocked = useUiStore(
    (state) => state.toggleControlPanelDocked,
  );
  const PlayStateIcon = isPlaying ? Pause : Play;
  const isStochasticSeed = isVolumeSeedStochastic(
    seedPatternId,
    seedAgeStampMode,
  );
  const sproutVolume = isStochasticSeed ? reseedVolume : applySeed;

  return (
    <div
      aria-label="3D panel actions"
      className="panel-toolbar"
      role="group"
    >
      <div className="panel-toolbar-cluster">
        <div className="toolbar-button-slot">
          <ToolbarButton
            label={isPlaying ? 'Pause volume simulation' : 'Play volume simulation'}
            onClick={togglePlaying}
          >
            <PlayStateIcon size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton
            disabled={isPlaying}
            label="Advance volume by one step"
            onClick={stepOnce}
          >
            <StepForward size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton
            label={isStochasticSeed
              ? 'Reroll and apply volume seed'
              : 'Reapply volume seed'}
            onClick={sproutVolume}
          >
            <Sprout size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton
            label="Randomize unlocked volume controls"
            onClick={randomizeInstrument}
          >
            <Shuffle size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton label="Clear volume" onClick={clearVolume}>
            <Grid2x2X size={18} strokeWidth={2.25} />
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
