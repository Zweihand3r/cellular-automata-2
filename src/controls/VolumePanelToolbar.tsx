import {
  Binary,
  Grid2x2X,
  Orbit,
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
  getVolumeMaxNeighborCount,
  MAX_VOLUME_SPEED,
  MIN_VOLUME_SPEED,
  VOLUME_NEIGHBORHOOD_OPTIONS,
} from '../constants/volumeDefaults';
import type { SeedAgeStampMode } from '../constants/seedOptions';
import {
  findMatchingVolumeRulePreset,
  getVolumeRulePresets,
} from '../constants/volumeRulePresets';
import { formatRuleNotation } from '../simulation/rules/ruleNotation';
import { hasFlashingZeroNeighborBirth } from '../simulation/rules/ruleSafety';
import { isVolumeSeedStochastic } from '../simulation/volume/seeding/volumeSeedPatterns';
import { VOLUME_SEED_PRESETS } from '../simulation/volume/seeding/volumeSeedPresets';
import type { VolumeSeedPatternId } from '../simulation/volume/seeding/volumeSeedTypes';
import type { VolumeSeedRegion } from '../simulation/seeding/seedTypes';
import { applyVolumeVisualPreset } from '../state/applyVolumeVisualPreset';
import {
  useUiStore,
  type ControlPanelMode,
} from '../state/useUiStore';
import { useVolumeInstrumentStore } from '../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../state/useVolumeRandomizerStore';
import { useSnapshotStore } from '../state/useSnapshotStore';
import type { VolumeNeighborhoodId } from '../state/volume/volumeTypes';
import { PanelModeToolbarControl } from './components/domain/panel/PanelModeToolbarControl';
import { CameraToolbarControl } from './components/domain/camera/CameraToolbarControl';
import { CameraToolbarContext } from './components/domain/camera/CameraToolbarContext';
import { RandomizeToolbarContext } from './components/domain/randomizer/RandomizeToolbarContext';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from './components/domain/randomizer/randomizerControlOptions';
import { useVolumeLastUsedFocusSummary } from './volume/useVolumeLastUsedFocusSummary';
import { useVolumeUnsupportedFocusNote } from './volume/useVolumeUnsupportedFocusNote';
import {
  RuleToolbarContext,
  type RuleToolbarNeighborhoodOption,
} from './components/domain/rules/RuleToolbarContext';
import { ZERO_NEIGHBOR_BIRTH_CAUTION } from './components/domain/rules/ruleCautions';
import { SeedRegionShortcutControls } from './components/domain/seeding/SeedRegionShortcutControls';
import { SeedToolbarContext } from './components/domain/seeding/SeedToolbarContext';
import { VOLUME_SEED_TOOLBAR_OPTIONS } from './components/domain/seeding/seedControlOptions';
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
  CameraToolbarSubpage,
  PanelToolbarContext,
  RuleToolbarPage,
  SeedToolbarSubpage,
  VisualTimingLayer,
} from './toolbarContext';
import './PanelToolbar.css';

type VolumePanelToolbarProps = {
  controlPanelMode: ControlPanelMode;
  onClose: () => void;
};

type ExpandedToolbarControl = 'panel-mode' | 'visual' | 'camera' | null;
const toolbarPageTransition = { duration: 0.14, ease: 'easeOut' as const };

export function VolumePanelToolbar({
  controlPanelMode,
  onClose,
}: VolumePanelToolbarProps) {
  const playButtonRef = useRef<HTMLButtonElement>(null);
  const randomizeButtonRef = useRef<HTMLButtonElement>(null);
  const seedButtonRef = useRef<HTMLButtonElement>(null);
  const ruleButtonRef = useRef<HTMLButtonElement>(null);
  const visualButtonRef = useRef<HTMLButtonElement>(null);
  const cameraButtonRef = useRef<HTMLButtonElement>(null);
  const [cameraContextAutoFocus, setCameraContextAutoFocus] = useState(false);
  const [cameraContextFocusPage, setCameraContextFocusPage] = useState<CameraToolbarSubpage>('navigation');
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
  const [ruleContextAutoFocus, setRuleContextAutoFocus] = useState(false);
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
  const seedRegion = useVolumeInstrumentStore((state) => state.seedRegion);
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const applySeed = useVolumeInstrumentStore((state) => state.applySeed);
  const clearVolume = useVolumeInstrumentStore(
    (state) => state.clearVolume,
  );
  const reseedVolume = useVolumeInstrumentStore(
    (state) => state.reseedVolume,
  );
  const selectSeedPattern = useVolumeInstrumentStore(
    (state) => state.selectSeedPattern,
  );
  const selectSeedPreset = useVolumeInstrumentStore(
    (state) => state.selectSeedPreset,
  );
  const setSeedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.setSeedAgeStampMode,
  );
  const setSeedRegion = useVolumeInstrumentStore(
    (state) => state.setSeedRegion,
  );
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const stateCount = useVolumeInstrumentStore((state) => state.stateCount);
  const survival = useVolumeInstrumentStore((state) => state.survival);
  const selectRulePreset = useVolumeInstrumentStore(
    (state) => state.selectRulePreset,
  );
  const setBirthCounts = useVolumeInstrumentStore(
    (state) => state.setBirthCounts,
  );
  const setNeighborhoodId = useVolumeInstrumentStore(
    (state) => state.setNeighborhoodId,
  );
  const setStateCount = useVolumeInstrumentStore(
    (state) => state.setStateCount,
  );
  const setSurvivalCounts = useVolumeInstrumentStore(
    (state) => state.setSurvivalCounts,
  );
  const cameraMode = useVolumeInstrumentStore((state) => state.cameraMode);
  const setCameraMode = useVolumeInstrumentStore((state) => state.setCameraMode);
  const flyCameraSpeed = useVolumeInstrumentStore((state) => state.flyCameraSpeed);
  const setFlyCameraSpeed = useVolumeInstrumentStore((state) => state.setFlyCameraSpeed);
  const autoRotate = useVolumeInstrumentStore((state) => state.autoRotate);
  const setAutoRotate = useVolumeInstrumentStore((state) => state.setAutoRotate);
  const resetCamera = useVolumeInstrumentStore((state) => state.resetCamera);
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
  const randomizerFocusNote = useVolumeUnsupportedFocusNote();
  const randomizerLastUsedFocusSummary = useVolumeLastUsedFocusSummary();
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
  const openRuleContext = useCallback((
    page: RuleToolbarPage,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setRuleContextAutoFocus(event.button === 0);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'rule', page });
  }, [guardToolbarHover]);
  const closeRuleContext = useCallback((restoreFocus = false) => {
    setToolbarContext(null);

    if (restoreFocus) {
      requestAnimationFrame(() => ruleButtonRef.current?.focus());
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
  const handleCameraExpandedChange = useCallback((expanded: boolean) => {
    setExpandedControl((current) => expanded ? 'camera' : current === 'camera' ? null : current);
  }, []);
  const openCameraContext = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    setExpandedControl(null);
    setCameraContextAutoFocus(event.button === 0);
    setCameraContextFocusPage('navigation');
    guardToolbarHover('transition');
    setToolbarContext({ type: 'camera', page: 'controls' });
  }, [guardToolbarHover]);
  const openCameraPage = useCallback((page: CameraToolbarSubpage, autoFocus: boolean) => {
    setCameraContextAutoFocus(autoFocus);
    setCameraContextFocusPage(page);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'camera', page });
  }, [guardToolbarHover]);
  const returnToCameraControls = useCallback((restoreFocus = false) => {
    setCameraContextAutoFocus(restoreFocus);
    guardToolbarHover('return');
    setToolbarContext({ type: 'camera', page: 'controls' });
  }, [guardToolbarHover]);
  const closeCameraContext = useCallback((restoreFocus = false) => {
    setToolbarContext(null);
    if (restoreFocus) requestAnimationFrame(() => cameraButtonRef.current?.focus());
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
  const seedPresets = VOLUME_SEED_PRESETS.filter(
    (preset) => preset.patternId === seedPatternId,
  );
  const volumeRuleNeighborhoodOptions: readonly RuleToolbarNeighborhoodOption<
    VolumeNeighborhoodId
  >[] = VOLUME_NEIGHBORHOOD_OPTIONS.map((neighborhood) => ({
    id: neighborhood.value,
    label: neighborhood.label,
    shortLabel: neighborhood.notationLabel,
    value: neighborhood.value,
  }));
  const matchingRulePreset = findMatchingVolumeRulePreset(
    neighborhoodId,
    birth,
    stateCount,
    survival,
  );
  const ruleMaxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);
  const ruleToolbarPresets = getVolumeRulePresets(neighborhoodId).map(
    (preset) => ({
      cautionMessage: hasFlashingZeroNeighborBirth(preset, ruleMaxNeighborCount)
        ? ZERO_NEIGHBOR_BIRTH_CAUTION.message
        : undefined,
      familyLabel: preset.stateCount > 2 ? 'G' : 'B',
      id: preset.id,
      name: preset.name,
      notation: formatRuleNotation(preset, {
        maxNeighborCount: ruleMaxNeighborCount,
      }),
      selected: matchingRulePreset?.id === preset.id,
      value: preset,
    }),
  );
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
    )
    || (
      toolbarContext?.type === 'seed'
      && toolbarContext.page !== 'controls'
    )
    || toolbarContext?.type === 'rule'
    || (toolbarContext?.type === 'camera' && toolbarContext.page !== 'controls');
  const activeToolbarContextType = toolbarContext?.type ?? null;
  const toolbarContextAutoFocus = activeToolbarContextType === 'transport'
    ? transportContextAutoFocus
    : activeToolbarContextType === 'randomize'
      ? randomizeContextAutoFocus
      : activeToolbarContextType === 'seed'
        ? seedContextAutoFocus
        : activeToolbarContextType === 'rule'
          ? ruleContextAutoFocus
          : activeToolbarContextType === 'visual-presets'
            || activeToolbarContextType === 'visual-timing'
            ? visualContextAutoFocus
            : activeToolbarContextType === 'camera' ? cameraContextAutoFocus : false;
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
          : toolbarContext?.type === 'rule'
            && toolbarContext.page === 'editor'
            ? '.rule-toolbar-neighborhoods [role="radio"][aria-checked="true"]'
            : activeToolbarContextType === 'visual-timing'
              ? '.visual-timing-toolbar-context button:not(:disabled), .visual-timing-toolbar-context input:not(:disabled)'
              : toolbarContext?.type === 'camera' && toolbarContext.page === 'controls'
                ? `.camera-toolbar-${cameraContextFocusPage}-trigger` : undefined;
  const closeActiveToolbarContext = useCallback((restoreFocus = false) => {
    if (activeToolbarContextType === 'transport') {
      closeTransportContext(restoreFocus);
    } else if (activeToolbarContextType === 'randomize') {
      closeRandomizeContext(restoreFocus);
    } else if (activeToolbarContextType === 'seed') {
      closeSeedContext(restoreFocus);
    } else if (activeToolbarContextType === 'rule') {
      closeRuleContext(restoreFocus);
    } else if (activeToolbarContextType === 'camera') {
      closeCameraContext(restoreFocus);
    } else if (
      activeToolbarContextType === 'visual-presets'
      || activeToolbarContextType === 'visual-timing'
    ) {
      closeVisualContext(restoreFocus);
    }
  }, [
    activeToolbarContextType,
    closeRandomizeContext,
    closeRuleContext,
    closeSeedContext,
    closeTransportContext,
    closeVisualContext,
    closeCameraContext,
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
      aria-label="3D panel actions"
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
              focusNote={randomizerFocusNote?.text ?? randomizerLastUsedFocusSummary}
              focusOptions={VOLUME_RANDOMIZER_FOCUS_OPTIONS}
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
              areaControls={(
                <SeedRegionShortcutControls
                  dimensions={gridDimensions}
                  region={seedRegion}
                  variant="toolbar-header"
                  onChange={(nextRegion) => {
                    setSeedRegion(nextRegion as VolumeSeedRegion);
                  }}
                />
              )}
              autoFocus={seedContextAutoFocus}
              modeOptions={VOLUME_SEED_TOOLBAR_OPTIONS}
              page={toolbarContext.page}
              presets={seedPresets}
              selectedAgeStamp={seedAgeStampMode}
              selectedMode={seedPatternId}
              onAgeStampChange={(mode) => {
                setSeedAgeStampMode(mode as SeedAgeStampMode);
                applySeed();
              }}
              onApply={applySeed}
              onModeChange={(mode) => {
                selectSeedPattern(mode as VolumeSeedPatternId);
                applySeed();
              }}
              onOpenPage={openSeedPage}
              onPresetSelect={selectSeedPreset}
              onRequestClose={closeSeedContext}
              onReturnToControls={returnToSeedControls}
            />
          </motion.div>
        ) : toolbarContext?.type === 'rule' ? (
          <motion.div
            key={`rule-${toolbarContext.page}`}
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <RuleToolbarContext
              autoFocus={ruleContextAutoFocus}
              birth={birth}
              maxNeighborCount={ruleMaxNeighborCount}
              neighborhoodOptions={volumeRuleNeighborhoodOptions}
              page={toolbarContext.page}
              presets={ruleToolbarPresets}
              selectedNeighborhoodId={neighborhoodId}
              stateCount={stateCount}
              survival={survival}
              onBirthChange={setBirthCounts}
              onNeighborhoodChange={setNeighborhoodId}
              onPresetSelect={selectRulePreset}
              onRequestClose={closeRuleContext}
              onStateCountChange={setStateCount}
              onSurvivalChange={setSurvivalCounts}
            />
          </motion.div>
        ) : toolbarContext?.type === 'camera' ? (
          <motion.div
            key={`camera-${toolbarContext.page}`}
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <CameraToolbarContext
              mode={cameraMode}
              speed={flyCameraSpeed}
              autoFocus={cameraContextAutoFocus}
              page={toolbarContext.page}
              onOpenPage={openCameraPage}
              onReturnToControls={returnToCameraControls}
              onModeChange={setCameraMode}
              onSpeedChange={setFlyCameraSpeed}
              onReset={resetCamera}
              onRequestClose={closeCameraContext}
              normalControls={(
                <ToolbarToggle
                  className="camera-toolbar-text-action"
                  text="Auto orbit"
                  label="Enable camera auto orbit"
                  pressedLabel="Disable camera auto orbit"
                  pressed={autoRotate}
                  onToggle={() => setAutoRotate(!autoRotate)}
                >
                  <Orbit aria-hidden="true" size={18} />
                </ToolbarToggle>
              )}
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
                    { input: 'lmb', label: 'Re-seed volume' },
                    { input: 'rmb', label: 'Seed controls' },
                  ]}
                  label="Re-seed volume"
                  onClick={sproutVolume}
                  onContextMenu={openSeedContext}
                >
                  <Sprout size={18} strokeWidth={2.25} />
                </ToolbarButton>
              </div>

              <div className="toolbar-button-slot">
                <ToolbarButton
                  ref={ruleButtonRef}
                  inputHints={[
                    { input: 'lmb', label: 'Edit rules' },
                    { input: 'rmb', label: 'Rule presets' },
                  ]}
                  label="Rule shortcuts"
                  onClick={(event) => openRuleContext('editor', event)}
                  onContextMenu={(event) => openRuleContext('presets', event)}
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

              <div className="toolbar-button-slot camera-toolbar-slot">
                <CameraToolbarControl
                  buttonRef={cameraButtonRef}
                  mode={cameraMode}
                  onModeChange={setCameraMode}
                  onContextMenu={openCameraContext}
                  onExpandedChange={handleCameraExpandedChange}
                />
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
