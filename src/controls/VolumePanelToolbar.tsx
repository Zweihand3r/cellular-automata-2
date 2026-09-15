import {
  Grid2x2X,
  PanelRight,
  Pause,
  Play,
  Rocket,
  Shuffle,
  Sprout,
  Undo,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { isVolumeSeedStochastic } from '../simulation/volume/seeding/volumeSeedPatterns';
import { applyVolumeVisualPreset } from '../state/applyVolumeVisualPreset';
import { useUiStore } from '../state/useUiStore';
import { useVolumeInstrumentStore } from '../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../state/useVolumeRandomizerStore';
import { useSnapshotStore } from '../state/useSnapshotStore';
import { ToolbarButton } from './components/ui/ToolbarButton';
import { ToolbarToggle } from './components/ui/ToolbarToggle';
import { GlobalVisualToolbarButton } from './components/domain/visual/GlobalVisualToolbarButton';
import './PanelToolbar.css';

type VolumePanelToolbarProps = {
  isDocked: boolean;
  onClose: () => void;
};

export function VolumePanelToolbar({
  isDocked,
  onClose,
}: VolumePanelToolbarProps) {
  const [isVisualExpanded, setIsVisualExpanded] = useState(false);
  const isPlaying = useVolumeInstrumentStore((state) => state.isPlaying);
  const seedDesignerPreviewActive = useVolumeInstrumentStore(
    (state) => state.seedDesignerPreviewActive,
  );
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
  const cameraMode = useVolumeInstrumentStore((state) => state.cameraMode);
  const toggleCameraMode = useVolumeInstrumentStore(
    (state) => state.toggleCameraMode,
  );
  const togglePlaying = useVolumeInstrumentStore(
    (state) => state.togglePlaying,
  );
  const visualLayers = useVolumeInstrumentStore((state) => state.visualLayers);
  const toggleVisualLayer = useVolumeInstrumentStore(
    (state) => state.toggleVisualLayer,
  );
  const randomizeInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeInstrument,
  );
  const toggleControlPanelDocked = useUiStore(
    (state) => state.toggleControlPanelDocked,
  );
  const activeSnapshotId = useSnapshotStore(
    (state) => state.activeSnapshotId,
  );
  const snapshotItems = useSnapshotStore((state) => state.snapshotItems);
  const applyPreviousSnapshot = useSnapshotStore(
    (state) => state.applyPreviousSnapshot,
  );
  const PlayStateIcon = isPlaying ? Pause : Play;
  const isStochasticSeed = isVolumeSeedStochastic(
    seedPatternId,
    seedAgeStampMode,
  );
  const sproutVolume = isStochasticSeed ? reseedVolume : applySeed;
  const activeSnapshotIndex = activeSnapshotId
    ? snapshotItems.findIndex((item) => item.id === activeSnapshotId)
    : -1;
  const canApplyPreviousSnapshot = activeSnapshotIndex === -1
    ? snapshotItems.length > 0
    : activeSnapshotIndex < snapshotItems.length - 1;

  return (
    <div
      aria-label="3D panel actions"
      className={`panel-toolbar${isVisualExpanded ? ' has-expanded-visual' : ''}`}
      role="group"
    >
      <div className="panel-toolbar-cluster">
        <div className="toolbar-button-slot">
          <ToolbarButton
            disabled={seedDesignerPreviewActive}
            label={isPlaying ? 'Pause simulation' : 'Play simulation'}
            onClick={togglePlaying}
          >
            <PlayStateIcon size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton
            label="Randomize instrument"
            onClick={randomizeInstrument}
          >
            <Shuffle size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton
            label="Re-seed volume"
            onClick={sproutVolume}
          >
            <Sprout size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarToggle
            label="Enable fly camera"
            pressed={cameraMode === 'fly'}
            pressedLabel="Use orbit camera"
            onToggle={toggleCameraMode}
          >
            <Rocket size={18} strokeWidth={2.25} />
          </ToolbarToggle>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton label="Clear volume" onClick={clearVolume}>
            <Grid2x2X size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton
            disabled={!canApplyPreviousSnapshot}
            label="Previous snapshot"
            onClick={applyPreviousSnapshot}
          >
            <Undo size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot visual-toolbar-slot">
          <GlobalVisualToolbarButton
            visualLayers={visualLayers}
            onExpandedChange={setIsVisualExpanded}
            onSelectPreset={applyVolumeVisualPreset}
            onToggle={toggleVisualLayer}
          />
        </div>
      </div>

      <div className="panel-toolbar-cluster">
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
