import { Brush, Grid2x2X, PanelRight, Pause, Play, Shuffle, Sprout, Undo, X } from 'lucide-react';
import { useState } from 'react';
import { reseedCanvasWithPatternRulePolicy } from '../state/patternSeedActions';
import { applyVisualPreset } from '../state/applyVisualPreset';
import { useInstrumentStore } from '../state/useInstrumentStore';
import { useRandomizerStore } from '../state/useRandomizerStore';
import { useSnapshotStore } from '../state/useSnapshotStore';
import { useUiStore } from '../state/useUiStore';
import { ToolbarButton } from './components/ui/ToolbarButton';
import { ToolbarToggle } from './components/ui/ToolbarToggle';
import { GlobalVisualToolbarButton } from './components/domain/visual/GlobalVisualToolbarButton';
import './PanelToolbar.css';

type PanelToolbarProps = {
  isDocked: boolean;
  onClose: () => void;
};

export function PanelToolbar({ isDocked, onClose }: PanelToolbarProps) {
  const [isVisualExpanded, setIsVisualExpanded] = useState(false);
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const seedDesignerPreviewActive = useInstrumentStore((state) => state.seedDesignerPreviewActive);
  const togglePlaying = useInstrumentStore((state) => state.togglePlaying);
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const brushEnabled = useInstrumentStore((state) => state.brushEnabled);
  const toggleBrush = useInstrumentStore((state) => state.toggleBrush);
  const clearCanvas = useInstrumentStore((state) => state.clearCanvas);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const toggleVisualLayer = useInstrumentStore((state) => state.toggleVisualLayer);
  const activeSnapshotId = useSnapshotStore((state) => state.activeSnapshotId);
  const snapshotItems = useSnapshotStore((state) => state.snapshotItems);
  const applyPreviousSnapshot = useSnapshotStore((state) => state.applyPreviousSnapshot);
  const toggleControlPanelDocked = useUiStore((state) => state.toggleControlPanelDocked);
  const PlayStateIcon = isPlaying ? Pause : Play;
  const activeSnapshotIndex = activeSnapshotId
    ? snapshotItems.findIndex((item) => item.id === activeSnapshotId)
    : -1;
  const canApplyPreviousSnapshot =
    activeSnapshotIndex === -1
      ? snapshotItems.length > 0
      : activeSnapshotIndex < snapshotItems.length - 1;

  return (
    <div
      aria-label="Panel actions"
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
            label="Re-seed canvas"
            onClick={reseedCanvasWithPatternRulePolicy}
          >
            <Sprout size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarToggle
            label={brushEnabled ? 'Disable brush' : 'Enable brush'}
            pressed={brushEnabled}
            pressedLabel="Disable brush"
            onToggle={toggleBrush}
          >
            <Brush size={18} strokeWidth={2.25} />
          </ToolbarToggle>
        </div>

        <div className="toolbar-button-slot">
          <ToolbarButton
            label="Clear canvas"
            onClick={clearCanvas}
          >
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
            onSelectPreset={applyVisualPreset}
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
