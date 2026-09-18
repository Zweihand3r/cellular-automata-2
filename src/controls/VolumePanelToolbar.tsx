import {
  Binary,
  Grid2x2X,
  Pause,
  Play,
  Rocket,
  Shuffle,
  Sprout,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  useCallback,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import {
  MAX_VOLUME_SPEED,
  MIN_VOLUME_SPEED,
} from '../constants/volumeDefaults';
import { isVolumeSeedStochastic } from '../simulation/volume/seeding/volumeSeedPatterns';
import { applyVolumeVisualPreset } from '../state/applyVolumeVisualPreset';
import {
  useUiStore,
  type ControlPanelMode,
} from '../state/useUiStore';
import { useVolumeInstrumentStore } from '../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../state/useVolumeRandomizerStore';
import { useSnapshotStore } from '../state/useSnapshotStore';
import { PanelModeToolbarControl } from './components/domain/panel/PanelModeToolbarControl';
import { RandomizeToolbarContext } from './components/domain/randomizer/RandomizeToolbarContext';
import { TransportToolbarContext } from './components/domain/simulation/TransportToolbarContext';
import { GlobalVisualToolbarButton } from './components/domain/visual/GlobalVisualToolbarButton';
import { VisualPresetToolbarContext } from './components/domain/visual/VisualPresetToolbarContext';
import { VisualTimingToolbarContext } from './components/domain/visual/VisualTimingToolbarContext';
import { ToolbarButton } from './components/ui/ToolbarButton';
import { ToolbarToggle } from './components/ui/ToolbarToggle';
import type {
  PanelToolbarContext,
  VisualTimingLayer,
} from './toolbarContext';
import './PanelToolbar.css';

type VolumePanelToolbarProps = {
  controlPanelMode: ControlPanelMode;
  onClose: () => void;
};

type ExpandedToolbarControl = 'panel-mode' | 'visual' | null;
const toolbarPageTransition = { duration: 0.14, ease: 'easeOut' as const };

export function VolumePanelToolbar({
  controlPanelMode,
  onClose,
}: VolumePanelToolbarProps) {
  const playButtonRef = useRef<HTMLButtonElement>(null);
  const randomizeButtonRef = useRef<HTMLButtonElement>(null);
  const visualButtonRef = useRef<HTMLButtonElement>(null);
  const [expandedControl, setExpandedControl] =
    useState<ExpandedToolbarControl>(null);
  const [toolbarContext, setToolbarContext] =
    useState<PanelToolbarContext>(null);
  const [transportContextAutoFocus, setTransportContextAutoFocus] =
    useState(false);
  const [randomizeContextAutoFocus, setRandomizeContextAutoFocus] =
    useState(false);
  const [visualContextAutoFocus, setVisualContextAutoFocus] = useState(false);
  const isPlaying = useVolumeInstrumentStore((state) => state.isPlaying);
  const speed = useVolumeInstrumentStore((state) => state.speed);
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
  const setSpeed = useVolumeInstrumentStore((state) => state.setSpeed);
  const stepOnce = useVolumeInstrumentStore((state) => state.stepOnce);
  const visualLayers = useVolumeInstrumentStore((state) => state.visualLayers);
  const toggleVisualLayer = useVolumeInstrumentStore(
    (state) => state.toggleVisualLayer,
  );
  const ageLength = useVolumeInstrumentStore((state) => state.ageLength);
  const ageLoop = useVolumeInstrumentStore((state) => state.ageLoop);
  const setAgeLength = useVolumeInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useVolumeInstrumentStore((state) => state.setAgeLoop);
  const trailLength = useVolumeInstrumentStore((state) => state.trailLength);
  const trailLoop = useVolumeInstrumentStore((state) => state.trailLoop);
  const setTrailLength = useVolumeInstrumentStore(
    (state) => state.setTrailLength,
  );
  const setTrailLoop = useVolumeInstrumentStore((state) => state.setTrailLoop);
  const randomizeInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeInstrument,
  );
  const randomizeRuleSection = useVolumeRandomizerStore(
    (state) => state.randomizeRuleSection,
  );
  const randomizeSeedSection = useVolumeRandomizerStore(
    (state) => state.randomizeSeedSection,
  );
  const randomizeVisualSection = useVolumeRandomizerStore(
    (state) => state.randomizeVisualSection,
  );
  const randomizerFocus = useVolumeRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const setRandomizerStrategy = useVolumeRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const setControlPanelMode = useUiStore(
    (state) => state.setControlPanelMode,
  );
  const prefersReducedMotion = useReducedMotion();
  const activeToolbarPageTransition = prefersReducedMotion
    ? { duration: 0 }
    : toolbarPageTransition;
  const isDocked = controlPanelMode === 'docked';
  const openTransportContext = useCallback((
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setTransportContextAutoFocus(event.button === 0);
    setToolbarContext({ type: 'transport' });
  }, []);
  const closeTransportContext = useCallback((restoreFocus = false) => {
    setToolbarContext(null);

    if (restoreFocus) {
      requestAnimationFrame(() => playButtonRef.current?.focus());
    }
  }, []);
  const openRandomizeContext = useCallback((
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setRandomizeContextAutoFocus(event.button === 0);
    setToolbarContext({ type: 'randomize', page: 'controls' });
  }, []);
  const openRandomizeStrategy = useCallback((autoFocus: boolean) => {
    setRandomizeContextAutoFocus(autoFocus);
    setToolbarContext({ type: 'randomize', page: 'strategy' });
  }, []);
  const returnToRandomizeControls = useCallback((restoreFocus = false) => {
    setRandomizeContextAutoFocus(restoreFocus);
    setToolbarContext({ type: 'randomize', page: 'controls' });
  }, []);
  const closeRandomizeContext = useCallback((restoreFocus = false) => {
    setToolbarContext(null);

    if (restoreFocus) {
      requestAnimationFrame(() => randomizeButtonRef.current?.focus());
    }
  }, []);
  const openVisualPresetContext = useCallback((
    event: MouseEvent<HTMLElement>,
  ) => {
    setExpandedControl(null);
    setVisualContextAutoFocus(event.button === 0);
    setToolbarContext({ type: 'visual-presets' });
  }, []);
  const openVisualTimingContext = useCallback((
    layer: VisualTimingLayer,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setVisualContextAutoFocus(event.button === 0);
    setToolbarContext({ type: 'visual-timing', layer });
  }, []);
  const closeVisualContext = useCallback((restoreFocus = false) => {
    setToolbarContext(null);

    if (restoreFocus) {
      requestAnimationFrame(() => visualButtonRef.current?.focus());
    }
  }, []);
  const handleVisualExpandedChange = useCallback((expanded: boolean) => {
    setExpandedControl((current) => (
      expanded ? 'visual' : current === 'visual' ? null : current
    ));
  }, []);
  const handlePanelModeExpandedChange = useCallback((expanded: boolean) => {
    setExpandedControl((current) => (
      expanded ? 'panel-mode' : current === 'panel-mode' ? null : current
    ));
  }, []);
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
  const visualTimingLayer = toolbarContext?.type === 'visual-timing'
    ? toolbarContext.layer
    : null;
  const isVerticalContext = toolbarContext?.type === 'visual-presets'
    || (
      toolbarContext?.type === 'randomize'
      && toolbarContext.page === 'strategy'
    );

  return (
    <motion.div
      aria-label="3D panel actions"
      className={`panel-toolbar${isVerticalContext ? ' is-vertical-context' : ''}`}
      data-expanded-control={toolbarContext === null
        ? expandedControl ?? undefined
        : undefined}
      layout
      role="group"
      transition={activeToolbarPageTransition}
    >
      <AnimatePresence initial={false}>
        {toolbarContext?.type === 'transport' ? (
          <motion.div
            key="transport"
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <TransportToolbarContext
              autoFocus={transportContextAutoFocus}
              controlsDisabled={seedDesignerPreviewActive}
              isPlaying={isPlaying}
              maxSpeed={MAX_VOLUME_SPEED}
              minSpeed={MIN_VOLUME_SPEED}
              speed={speed}
              onRequestClose={closeTransportContext}
              onSpeedChange={setSpeed}
              onStep={stepOnce}
              onTogglePlaying={togglePlaying}
            />
          </motion.div>
        ) : toolbarContext?.type === 'randomize' ? (
          <motion.div
            key={`randomize-${toolbarContext.page}`}
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <RandomizeToolbarContext
              autoFocus={randomizeContextAutoFocus}
              canApplyPreviousSnapshot={canApplyPreviousSnapshot}
              page={toolbarContext.page}
              selectedFocus={randomizerFocus}
              onApplyPreviousSnapshot={applyPreviousSnapshot}
              onFocusChange={(focus) => {
                setRandomizerStrategy('instrument', focus);
              }}
              onOpenStrategy={openRandomizeStrategy}
              onRandomizeRule={randomizeRuleSection}
              onRandomizeSeed={randomizeSeedSection}
              onRandomizeVisual={randomizeVisualSection}
              onRequestClose={closeRandomizeContext}
              onReturnToControls={returnToRandomizeControls}
            />
          </motion.div>
        ) : toolbarContext?.type === 'visual-presets' ? (
          <motion.div
            key="visual-presets"
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <VisualPresetToolbarContext
              autoFocus={visualContextAutoFocus}
              onRequestClose={closeVisualContext}
              onSelectPreset={applyVolumeVisualPreset}
            />
          </motion.div>
        ) : visualTimingLayer ? (
          <motion.div
            key={`visual-timing-${visualTimingLayer}`}
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <VisualTimingToolbarContext
              autoFocus={visualContextAutoFocus}
              layer={visualTimingLayer}
              length={visualTimingLayer === 'age' ? ageLength : trailLength}
              loop={visualTimingLayer === 'age' ? ageLoop : trailLoop}
              onLengthChange={visualTimingLayer === 'age'
                ? setAgeLength
                : setTrailLength}
              onLoopChange={visualTimingLayer === 'age'
                ? setAgeLoop
                : setTrailLoop}
              onRequestClose={closeVisualContext}
            />
          </motion.div>
        ) : (
          <motion.div
            key="main"
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <div className="panel-toolbar-cluster">
              <div className="toolbar-button-slot">
                <ToolbarButton
                  ref={playButtonRef}
                  disabled={seedDesignerPreviewActive}
                  inputHints={[
                    {
                      input: 'lmb',
                      label: isPlaying ? 'Pause simulation' : 'Play simulation',
                    },
                    { input: 'rmb', label: 'Simulation controls' },
                  ]}
                  label={isPlaying ? 'Pause simulation' : 'Play simulation'}
                  onClick={togglePlaying}
                  onContextMenu={openTransportContext}
                >
                  <PlayStateIcon size={18} strokeWidth={2.25} />
                </ToolbarButton>
              </div>

              <div className="toolbar-button-slot">
                <ToolbarButton
                  ref={randomizeButtonRef}
                  inputHints={[
                    { input: 'lmb', label: 'Randomize instrument' },
                    { input: 'rmb', label: 'Randomize controls' },
                  ]}
                  label="Randomize instrument"
                  onClick={randomizeInstrument}
                  onContextMenu={openRandomizeContext}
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
                <ToolbarButton
                  disabled
                  label="Rule shortcuts"
                  onClick={() => undefined}
                >
                  <Binary size={18} strokeWidth={2.25} />
                </ToolbarButton>
              </div>

              <div className="toolbar-button-slot visual-toolbar-slot">
                <GlobalVisualToolbarButton
                  buttonRef={visualButtonRef}
                  visualLayers={visualLayers}
                  onExpandedChange={handleVisualExpandedChange}
                  onPresetContextMenu={openVisualPresetContext}
                  onTimingContextMenu={openVisualTimingContext}
                  onToggle={toggleVisualLayer}
                />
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
            </div>

            <div className="panel-toolbar-cluster">
              <div className="toolbar-button-slot panel-mode-toolbar-slot">
                <PanelModeToolbarControl
                  mode={controlPanelMode}
                  onExpandedChange={handlePanelModeExpandedChange}
                  onModeChange={setControlPanelMode}
                />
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
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
