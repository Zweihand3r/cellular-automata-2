import {
  Binary,
  Brush,
  Grid2x2X,
  Pause,
  Play,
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
  MAX_SPEED_STEPS_PER_SECOND,
  MIN_SPEED_STEPS_PER_SECOND,
} from '../constants/defaults';
import type { SeedAgeStampMode } from '../constants/seedOptions';
import { SEED_PRESETS } from '../simulation/seeding/seedPresets';
import type { SeedModeId, SeedRegion } from '../simulation/seeding/seedTypes';
import {
  applyCurrentSeedWithPatternRulePolicy,
  reseedCanvasWithPatternRulePolicy,
} from '../state/patternSeedActions';
import { applyVisualPreset } from '../state/applyVisualPreset';
import { useInstrumentStore } from '../state/useInstrumentStore';
import { useRandomizerStore } from '../state/useRandomizerStore';
import { useSnapshotStore } from '../state/useSnapshotStore';
import {
  useUiStore,
  type ControlPanelMode,
} from '../state/useUiStore';
import { PanelModeToolbarControl } from './components/domain/panel/PanelModeToolbarControl';
import { RandomizeToolbarContext } from './components/domain/randomizer/RandomizeToolbarContext';
import { SeedRegionShortcutControls } from './components/domain/seeding/SeedRegionShortcutControls';
import { SeedToolbarContext } from './components/domain/seeding/SeedToolbarContext';
import { SEED_MODE_OPTIONS } from './components/domain/seeding/seedControlOptions';
import { TransportToolbarContext } from './components/domain/simulation/TransportToolbarContext';
import { GlobalVisualToolbarButton } from './components/domain/visual/GlobalVisualToolbarButton';
import { VisualPresetToolbarContext } from './components/domain/visual/VisualPresetToolbarContext';
import { VisualTimingToolbarContext } from './components/domain/visual/VisualTimingToolbarContext';
import { ToolbarButton } from './components/ui/ToolbarButton';
import { ToolbarToggle } from './components/ui/ToolbarToggle';
import {
  useToolbarContextDismissal,
  type ToolbarContextHoverGuard,
} from './hooks/useToolbarContextDismissal';
import type {
  PanelToolbarContext,
  SeedToolbarSubpage,
  VisualTimingLayer,
} from './toolbarContext';
import './PanelToolbar.css';

type PanelToolbarProps = {
  controlPanelMode: ControlPanelMode;
  onClose: () => void;
};

type ExpandedToolbarControl = 'panel-mode' | 'visual' | null;
const toolbarPageTransition = { duration: 0.14, ease: 'easeOut' as const };

export function PanelToolbar({
  controlPanelMode,
  onClose,
}: PanelToolbarProps) {
  const playButtonRef = useRef<HTMLButtonElement>(null);
  const randomizeButtonRef = useRef<HTMLButtonElement>(null);
  const seedButtonRef = useRef<HTMLButtonElement>(null);
  const visualButtonRef = useRef<HTMLButtonElement>(null);
  const [expandedControl, setExpandedControl] =
    useState<ExpandedToolbarControl>(null);
  const [toolbarContext, setToolbarContext] =
    useState<PanelToolbarContext>(null);
  const [toolbarHoverGuard, setToolbarHoverGuard] =
    useState<ToolbarContextHoverGuard>({ key: 0, mode: 'transition' });
  const [transportContextAutoFocus, setTransportContextAutoFocus] =
    useState(false);
  const [randomizeContextAutoFocus, setRandomizeContextAutoFocus] =
    useState(false);
  const [seedContextAutoFocus, setSeedContextAutoFocus] = useState(false);
  const [seedContextFocusPage, setSeedContextFocusPage] =
    useState<SeedToolbarSubpage>('mode');
  const [visualContextAutoFocus, setVisualContextAutoFocus] = useState(false);
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const speed = useInstrumentStore((state) => state.speed);
  const seedDesignerPreviewActive = useInstrumentStore((state) => state.seedDesignerPreviewActive);
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedRegion = useInstrumentStore((state) => state.seedRegion);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const selectSeedMode = useInstrumentStore((state) => state.selectSeedMode);
  const selectSeedPreset = useInstrumentStore((state) => state.selectSeedPreset);
  const setSeedAgeStampMode = useInstrumentStore(
    (state) => state.setSeedAgeStampMode,
  );
  const setSeedRegion = useInstrumentStore((state) => state.setSeedRegion);
  const setSpeed = useInstrumentStore((state) => state.setSpeed);
  const stepOnce = useInstrumentStore((state) => state.stepOnce);
  const togglePlaying = useInstrumentStore((state) => state.togglePlaying);
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const randomizeRuleSection = useRandomizerStore(
    (state) => state.randomizeRuleSection,
  );
  const randomizeSeedSection = useRandomizerStore(
    (state) => state.randomizeSeedSection,
  );
  const randomizeVisualSection = useRandomizerStore(
    (state) => state.randomizeVisualSection,
  );
  const randomizerFocus = useRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const brushEnabled = useInstrumentStore((state) => state.brushEnabled);
  const toggleBrush = useInstrumentStore((state) => state.toggleBrush);
  const clearCanvas = useInstrumentStore((state) => state.clearCanvas);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const toggleVisualLayer = useInstrumentStore((state) => state.toggleVisualLayer);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const setTrailLength = useInstrumentStore((state) => state.setTrailLength);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const activeSnapshotId = useSnapshotStore((state) => state.activeSnapshotId);
  const snapshotItems = useSnapshotStore((state) => state.snapshotItems);
  const applyPreviousSnapshot = useSnapshotStore((state) => state.applyPreviousSnapshot);
  const setControlPanelMode = useUiStore((state) => state.setControlPanelMode);
  const prefersReducedMotion = useReducedMotion();
  const activeToolbarPageTransition = prefersReducedMotion
    ? { duration: 0 }
    : toolbarPageTransition;
  const isDocked = controlPanelMode === 'docked';
  const guardToolbarHover = useCallback((
    mode: ToolbarContextHoverGuard['mode'],
  ) => {
    setToolbarHoverGuard((current) => ({
      key: current.key + 1,
      mode,
    }));
  }, []);
  const openTransportContext = useCallback((
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setTransportContextAutoFocus(event.button === 0);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'transport' });
  }, [guardToolbarHover]);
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
    guardToolbarHover('transition');
    setToolbarContext({ type: 'randomize', page: 'controls' });
  }, [guardToolbarHover]);
  const openRandomizeStrategy = useCallback((autoFocus: boolean) => {
    setRandomizeContextAutoFocus(autoFocus);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'randomize', page: 'strategy' });
  }, [guardToolbarHover]);
  const returnToRandomizeControls = useCallback((restoreFocus = false) => {
    setRandomizeContextAutoFocus(restoreFocus);
    guardToolbarHover('return');
    setToolbarContext({ type: 'randomize', page: 'controls' });
  }, [guardToolbarHover]);
  const closeRandomizeContext = useCallback((restoreFocus = false) => {
    setToolbarContext(null);

    if (restoreFocus) {
      requestAnimationFrame(() => randomizeButtonRef.current?.focus());
    }
  }, []);
  const openSeedContext = useCallback((
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setSeedContextAutoFocus(event.button === 0);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'seed', page: 'controls' });
  }, [guardToolbarHover]);
  const openSeedPage = useCallback((
    page: SeedToolbarSubpage,
    autoFocus: boolean,
  ) => {
    setSeedContextAutoFocus(autoFocus);
    setSeedContextFocusPage(page);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'seed', page });
  }, [guardToolbarHover]);
  const returnToSeedControls = useCallback((restoreFocus = false) => {
    setSeedContextAutoFocus(restoreFocus);
    guardToolbarHover('return');
    setToolbarContext({ type: 'seed', page: 'controls' });
  }, [guardToolbarHover]);
  const closeSeedContext = useCallback((restoreFocus = false) => {
    setToolbarContext(null);

    if (restoreFocus) {
      requestAnimationFrame(() => seedButtonRef.current?.focus());
    }
  }, []);
  const openVisualPresetContext = useCallback((
    event: MouseEvent<HTMLElement>,
  ) => {
    setExpandedControl(null);
    setVisualContextAutoFocus(event.button === 0);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'visual-presets' });
  }, [guardToolbarHover]);
  const openVisualTimingContext = useCallback((
    layer: VisualTimingLayer,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setVisualContextAutoFocus(event.button === 0);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'visual-timing', layer });
  }, [guardToolbarHover]);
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
  const PlayStateIcon = isPlaying ? Pause : Play;
  const activeSnapshotIndex = activeSnapshotId
    ? snapshotItems.findIndex((item) => item.id === activeSnapshotId)
    : -1;
  const canApplyPreviousSnapshot =
    activeSnapshotIndex === -1
      ? snapshotItems.length > 0
      : activeSnapshotIndex < snapshotItems.length - 1;
  const seedPresets = seedModeId === 'image' || seedModeId === 'fixed'
    ? []
    : SEED_PRESETS.filter((preset) => preset.patternId === seedPatternId);
  const visualTimingLayer = toolbarContext?.type === 'visual-timing'
    ? toolbarContext.layer
    : null;
  const isVerticalContext = toolbarContext?.type === 'visual-presets'
    || (
      toolbarContext?.type === 'randomize'
      && toolbarContext.page === 'strategy'
    )
    || (
      toolbarContext?.type === 'seed'
      && toolbarContext.page !== 'controls'
    );
  const activeToolbarContextType = toolbarContext?.type ?? null;
  const toolbarContextAutoFocus = activeToolbarContextType === 'transport'
    ? transportContextAutoFocus
    : activeToolbarContextType === 'randomize'
      ? randomizeContextAutoFocus
      : activeToolbarContextType === 'seed'
        ? seedContextAutoFocus
        : activeToolbarContextType === 'visual-presets'
          || activeToolbarContextType === 'visual-timing'
          ? visualContextAutoFocus
          : false;
  const seedControlsFocusSelector = seedContextFocusPage === 'age-stamp'
    ? '.seed-toolbar-age-trigger'
    : `.seed-toolbar-${seedContextFocusPage}-trigger`;
  const toolbarContextInitialFocusSelector =
    activeToolbarContextType === 'transport'
      ? '.transport-toolbar-context button:not(:disabled), .transport-toolbar-context input:not(:disabled)'
      : toolbarContext?.type === 'randomize'
        && toolbarContext.page === 'controls'
        ? '.randomize-toolbar-strategy-trigger'
        : toolbarContext?.type === 'seed'
          && toolbarContext.page === 'controls'
          ? seedControlsFocusSelector
          : activeToolbarContextType === 'visual-timing'
            ? '.visual-timing-toolbar-context button:not(:disabled), .visual-timing-toolbar-context input:not(:disabled)'
            : undefined;
  const closeActiveToolbarContext = useCallback((restoreFocus = false) => {
    if (activeToolbarContextType === 'transport') {
      closeTransportContext(restoreFocus);
    } else if (activeToolbarContextType === 'randomize') {
      closeRandomizeContext(restoreFocus);
    } else if (activeToolbarContextType === 'seed') {
      closeSeedContext(restoreFocus);
    } else if (
      activeToolbarContextType === 'visual-presets'
      || activeToolbarContextType === 'visual-timing'
    ) {
      closeVisualContext(restoreFocus);
    }
  }, [
    activeToolbarContextType,
    closeRandomizeContext,
    closeSeedContext,
    closeTransportContext,
    closeVisualContext,
  ]);
  const {
    rootRef: toolbarRootRef,
    onPointerDownCapture: onToolbarPointerDownCapture,
    onPointerEnter: onToolbarPointerEnter,
    onPointerLeave: onToolbarPointerLeave,
  } = useToolbarContextDismissal({
    active: toolbarContext !== null,
    autoFocus: toolbarContextAutoFocus,
    hoverGuard: toolbarHoverGuard,
    initialFocusSelector: toolbarContextInitialFocusSelector,
    onRequestClose: closeActiveToolbarContext,
  });

  return (
    <motion.div
      ref={toolbarRootRef}
      aria-label="Panel actions"
      className={`panel-toolbar${isVerticalContext ? ' is-vertical-context' : ''}`}
      data-expanded-control={toolbarContext === null
        ? expandedControl ?? undefined
        : undefined}
      layout
      role="group"
      transition={activeToolbarPageTransition}
      onPointerDownCapture={onToolbarPointerDownCapture}
      onPointerEnter={onToolbarPointerEnter}
      onPointerLeave={onToolbarPointerLeave}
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
              controlsDisabled={seedDesignerPreviewActive}
              isPlaying={isPlaying}
              maxSpeed={MAX_SPEED_STEPS_PER_SECOND}
              minSpeed={MIN_SPEED_STEPS_PER_SECOND}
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
        ) : toolbarContext?.type === 'seed' ? (
          <motion.div
            key={`seed-${toolbarContext.page}`}
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <SeedToolbarContext
              ageStampDisabled={seedModeId === 'image'}
              areaControls={(
                <SeedRegionShortcutControls
                  dimensions={{
                    height: gridMetrics.rows,
                    width: gridMetrics.columns,
                  }}
                  region={seedRegion}
                  variant="toolbar-header"
                  onChange={(nextRegion) => {
                    setSeedRegion(nextRegion as SeedRegion);
                  }}
                />
              )}
              autoFocus={seedContextAutoFocus}
              modeOptions={SEED_MODE_OPTIONS}
              page={toolbarContext.page}
              presets={seedPresets}
              selectedAgeStamp={seedAgeStampMode}
              selectedMode={seedModeId}
              onAgeStampChange={(mode) => {
                setSeedAgeStampMode(mode as SeedAgeStampMode);
                void applyCurrentSeedWithPatternRulePolicy();
              }}
              onApply={applyCurrentSeedWithPatternRulePolicy}
              onModeChange={(mode) => {
                const modeId = mode as SeedModeId;

                void selectSeedMode(modeId).then(() => {
                  if (useInstrumentStore.getState().seedModeId === modeId) {
                    return applyCurrentSeedWithPatternRulePolicy();
                  }
                });
              }}
              onOpenPage={openSeedPage}
              onPresetSelect={selectSeedPreset}
              onRequestClose={closeSeedContext}
              onReturnToControls={returnToSeedControls}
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
              onSelectPreset={applyVisualPreset}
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
                  ref={seedButtonRef}
                  inputHints={[
                    { input: 'lmb', label: 'Re-seed canvas' },
                    { input: 'rmb', label: 'Seed controls' },
                  ]}
                  label="Re-seed canvas"
                  onClick={reseedCanvasWithPatternRulePolicy}
                  onContextMenu={openSeedContext}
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
