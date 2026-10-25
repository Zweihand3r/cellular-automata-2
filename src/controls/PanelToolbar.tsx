import {
  Binary,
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
  MAX_BRUSH_SIZE_CELLS,
  MAX_SPEED_STEPS_PER_SECOND,
  MIN_SPEED_STEPS_PER_SECOND,
} from '../constants/defaults';
import { BRUSH_TIP_OPTIONS } from '../constants/brushOptions';
import type { SeedAgeStampMode } from '../constants/seedOptions';
import { getRuleCatalogEntries } from '../constants/rulePresets';
import type { BrushShape } from '../simulation/brush/brushTypes';
import { getFixedPatternFootprint } from '../simulation/patterns/fixedPattern';
import { SEED_PRESETS } from '../simulation/seeding/seedPresets';
import { formatRuleNotation } from '../simulation/rules/ruleNotation';
import {
  getActiveRuleNeighborCount,
  getRuleNeighborhood,
  isStandardRuleNeighborhoodId,
  RULE_NEIGHBORHOODS,
  type RuleNeighborCount,
} from '../simulation/rules/ruleNeighborhood';
import { hasZeroNeighborBirth } from '../simulation/rules/ruleSafety';
import type { SeedModeId, SeedRegion } from '../simulation/seeding/seedTypes';
import {
  activateFixedBrushPatternWithRulePolicy,
  applyCurrentSeedWithPatternRulePolicy,
  reseedCanvasWithPatternRulePolicy,
} from '../state/patternSeedActions';
import { applyVisualPreset } from '../state/applyVisualPreset';
import { useInstrumentStore } from '../state/useInstrumentStore';
import { useGridSelectionStore } from '../state/useGridSelectionStore';
import { useRandomizerStore } from '../state/useRandomizerStore';
import { useSnapshotStore } from '../state/useSnapshotStore';
import {
  useUiStore,
  type ControlPanelMode,
} from '../state/useUiStore';
import { BrushToolbarContext } from './components/domain/brush/BrushToolbarContext';
import { CanvasToolToolbarControl } from './components/domain/canvas/CanvasToolToolbarControl';
import { CameraToolbarControl } from './components/domain/camera/CameraToolbarControl';
import { CameraToolbarContext } from './components/domain/camera/CameraToolbarContext';
import { PanelModeToolbarControl } from './components/domain/panel/PanelModeToolbarControl';
import { RandomizeToolbarContext } from './components/domain/randomizer/RandomizeToolbarContext';
import {
  RuleToolbarContext,
  type RuleToolbarNeighborhoodOption,
} from './components/domain/rules/RuleToolbarContext';
import {
  createInstrumentRulePreset,
  createInstrumentRulePresetSource,
  findDisplayedRulePreset,
  RULE_PRESET_FAMILY_GROUPS,
  sortRulePresetEntries,
} from './components/domain/rules/ruleControlOptions';
import { ZERO_NEIGHBOR_BIRTH_CAUTION } from './components/domain/rules/ruleCautions';
import {
  PREVIOUS_CUSTOM_NEIGHBORHOOD_VALUE,
  type RuleNeighborhoodControlValue,
  useRuleNeighborhoodControl,
} from './components/domain/rules/useRuleNeighborhoodControl';
import { SeedRegionShortcutControls } from './components/domain/seeding/SeedRegionShortcutControls';
import { SeedToolbarContext } from './components/domain/seeding/SeedToolbarContext';
import { SEED_MODE_OPTIONS } from './components/domain/seeding/seedControlOptions';
import { SelectionToolbarContext } from './components/domain/selection/SelectionToolbarContext';
import { TransportToolbarContext } from './components/domain/simulation/TransportToolbarContext';
import { GlobalVisualToolbarButton } from './components/domain/visual/GlobalVisualToolbarButton';
import { VisualPresetToolbarContext } from './components/domain/visual/VisualPresetToolbarContext';
import { VisualTimingToolbarContext } from './components/domain/visual/VisualTimingToolbarContext';
import { ToolbarButton } from './components/ui/ToolbarButton';
import {
  useToolbarContextDismissal,
  type ToolbarContextHoverGuard,
} from './hooks/useToolbarContextDismissal';
import type {
  BrushToolbarPage,
  CameraToolbarSubpage,
  PanelToolbarContext,
  RuleToolbarPage,
  SeedToolbarSubpage,
  VisualTimingLayer,
} from './toolbarContext';
import './PanelToolbar.css';

type PanelToolbarProps = {
  controlPanelMode: ControlPanelMode;
  onClose: () => void;
};

type ExpandedToolbarControl = 'panel-mode' | 'visual' | 'tools' | null;
const toolbarPageTransition = { duration: 0.14, ease: 'easeOut' as const };

export function PanelToolbar({
  controlPanelMode,
  onClose,
}: PanelToolbarProps) {
  const playButtonRef = useRef<HTMLButtonElement>(null);
  const randomizeButtonRef = useRef<HTMLButtonElement>(null);
  const seedButtonRef = useRef<HTMLButtonElement>(null);
  const ruleButtonRef = useRef<HTMLButtonElement>(null);
  const visualButtonRef = useRef<HTMLButtonElement>(null);
  const toolsButtonRef = useRef<HTMLButtonElement>(null);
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
  const [toolContextAutoFocus, setToolContextAutoFocus] = useState(false);
  const [cameraContextFocusPage, setCameraContextFocusPage] = useState<CameraToolbarSubpage>('navigation');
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
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const previousCustomRuleNeighborhoodMask = useInstrumentStore(
    (state) => state.previousCustomRuleNeighborhoodMask,
  );
  const rulePresetSource = useInstrumentStore((state) => state.rulePresetSource);
  const selectRulePreset = useInstrumentStore((state) => state.selectRulePreset);
  const setBirthCounts = useInstrumentStore((state) => state.setBirthCounts);
  const setRuleStateCount = useInstrumentStore(
    (state) => state.setRuleStateCount,
  );
  const setSurvivalCounts = useInstrumentStore(
    (state) => state.setSurvivalCounts,
  );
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
  const activeCanvasTool = useInstrumentStore((state) => state.activeCanvasTool);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const cameraNavigation = useInstrumentStore((state) => state.cameraNavigation);
  const setCameraMode = useInstrumentStore((state) => state.setCameraMode);
  const setFlyCameraSpeed = useInstrumentStore((state) => state.setFlyCameraSpeed);
  const landscapeCameraProjection = useInstrumentStore((state) => state.landscapeCameraProjection);
  const setLandscapeCameraProjection = useInstrumentStore((state) => state.setLandscapeCameraProjection);
  const resetLandscapeCamera = useInstrumentStore((state) => state.resetLandscapeCamera);
  const brushApplicationMode = useInstrumentStore(
    (state) => state.brushApplicationMode,
  );
  const brushShape = useInstrumentStore((state) => state.brushShape);
  const brushSize = useInstrumentStore((state) => state.brushSize);
  const fixedBrushPattern = useInstrumentStore(
    (state) => state.fixedBrushPattern,
  );
  const setBrushApplicationMode = useInstrumentStore(
    (state) => state.setBrushApplicationMode,
  );
  const setBrushShape = useInstrumentStore((state) => state.setBrushShape);
  const setBrushSize = useInstrumentStore((state) => state.setBrushSize);
  const setActiveCanvasTool = useInstrumentStore((state) => state.setActiveCanvasTool);
  const hasSelection = useGridSelectionStore((state) => state.bounds !== null);
  const clearSelection = useGridSelectionStore((state) => state.clearSelection);
  const activateProceduralBrush = useInstrumentStore(
    (state) => state.useCustomBrush,
  );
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
  const {
    ruleNeighborhood,
    selectNeighborhood,
  } = useRuleNeighborhoodControl();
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
  const openBrushContext = useCallback((
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setToolContextAutoFocus(event.button === 0);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'brush', page: 'controls' });
  }, [guardToolbarHover]);
  const openBrushPage = useCallback((
    page: Exclude<BrushToolbarPage, 'controls'>,
    autoFocus: boolean,
  ) => {
    setToolContextAutoFocus(autoFocus);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'brush', page });
  }, [guardToolbarHover]);
  const returnToBrushControls = useCallback((restoreFocus = false) => {
    setToolContextAutoFocus(restoreFocus);
    guardToolbarHover('return');
    setToolbarContext({ type: 'brush', page: 'controls' });
  }, [guardToolbarHover]);
  const openSelectionContext = useCallback((
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setExpandedControl(null);
    setToolContextAutoFocus(event.button === 0);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'selection' });
  }, [guardToolbarHover]);
  const openCameraContext = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    setExpandedControl(null);
    setToolContextAutoFocus(event.button === 0);
    setCameraContextFocusPage('navigation');
    guardToolbarHover('transition');
    setToolbarContext({ type: 'camera', page: 'controls' });
  }, [guardToolbarHover]);
  const openCameraPage = useCallback((page: CameraToolbarSubpage, autoFocus: boolean) => {
    setToolContextAutoFocus(autoFocus);
    setCameraContextFocusPage(page);
    guardToolbarHover('transition');
    setToolbarContext({ type: 'camera', page });
  }, [guardToolbarHover]);
  const returnToCameraControls = useCallback((restoreFocus = false) => {
    setToolContextAutoFocus(restoreFocus);
    guardToolbarHover('return');
    setToolbarContext({ type: 'camera', page: 'controls' });
  }, [guardToolbarHover]);
  const closeToolContext = useCallback((restoreFocus = false) => {
    setToolbarContext(null);

    if (restoreFocus) {
      requestAnimationFrame(() => toolsButtonRef.current?.focus());
    }
  }, []);
  const selectBrushTip = useCallback((nextTip: BrushShape) => {
    if (nextTip === 'custom') {
      activateProceduralBrush();
      return;
    }

    if (nextTip === 'pattern') {
      activateFixedBrushPatternWithRulePolicy();
      return;
    }

    setBrushShape(nextTip);
  }, [activateProceduralBrush, setBrushShape]);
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
  const handleToolsExpandedChange = useCallback((expanded: boolean) => {
    setExpandedControl((current) => (
      expanded ? 'tools' : current === 'tools' ? null : current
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
  const displayedRulePreset = findDisplayedRulePreset(
    rule,
    ruleNeighborhood,
    rulePresetSource,
  );
  const ruleCatalogEntries = isStandardRuleNeighborhoodId(ruleNeighborhood)
    ? getRuleCatalogEntries(ruleNeighborhood)
    : [];
  const rulePresetMaxNeighborCount =
    getRuleNeighborhood(ruleNeighborhood).maxNeighborCount;
  const ruleToolbarNeighborhoodOptions: readonly RuleToolbarNeighborhoodOption<
    RuleNeighborhoodControlValue
  >[] = [
    ...RULE_NEIGHBORHOODS.map((neighborhood) => ({
      id: neighborhood.id,
      label: neighborhood.label,
      shortLabel: neighborhood.notationLabel,
      value: neighborhood.id,
    })),
    ...(ruleNeighborhood === 'custom' || previousCustomRuleNeighborhoodMask
      ? [{
          id: 'custom',
          label: ruleNeighborhood === 'custom'
            ? 'Custom neighborhood'
            : 'Previous custom neighborhood',
          shortLabel: 'C',
          value: ruleNeighborhood === 'custom'
            ? 'custom' as const
            : PREVIOUS_CUSTOM_NEIGHBORHOOD_VALUE,
        }]
      : []),
  ];
  const ruleToolbarPresets = RULE_PRESET_FAMILY_GROUPS.flatMap((family) => (
    sortRulePresetEntries(
      ruleCatalogEntries.filter(
        (entry) => entry.stateFamily === family.id,
      ),
    ).map((entry) => ({
      cautionMessage: hasZeroNeighborBirth(entry)
        ? ZERO_NEIGHBOR_BIRTH_CAUTION.message
        : undefined,
      familyLabel: family.id === 'binary' ? 'B' : 'G',
      id: entry.id,
      name: entry.name,
      notation: formatRuleNotation(entry, {
        maxNeighborCount: rulePresetMaxNeighborCount,
      }),
      selected: displayedRulePreset?.id === entry.id,
      value: entry,
    }))
  ));
  const brushPatternBounds = brushShape === 'pattern'
    ? getFixedPatternFootprint(fixedBrushPattern)
    : undefined;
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
    || (toolbarContext?.type === 'camera' && toolbarContext.page !== 'controls')
    || (
      toolbarContext?.type === 'brush'
      && toolbarContext.page === 'tip'
    );
  const activeToolbarContextType = toolbarContext?.type ?? null;
  const toolbarContextAutoFocus = activeToolbarContextType === 'transport'
    ? transportContextAutoFocus
    : activeToolbarContextType === 'randomize'
      ? randomizeContextAutoFocus
      : activeToolbarContextType === 'seed'
        ? seedContextAutoFocus
        : activeToolbarContextType === 'rule'
          ? ruleContextAutoFocus
          : activeToolbarContextType === 'brush' || activeToolbarContextType === 'selection'
            || activeToolbarContextType === 'camera'
            ? toolContextAutoFocus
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
          : toolbarContext?.type === 'rule'
            && toolbarContext.page === 'editor'
            ? '.rule-toolbar-neighborhoods [role="radio"][aria-checked="true"]'
            : toolbarContext?.type === 'brush'
              && toolbarContext.page === 'controls'
              ? '.brush-toolbar-tip-trigger'
              : activeToolbarContextType === 'selection'
                ? '.selection-toolbar-context button:not(:disabled)'
                : toolbarContext?.type === 'camera' && toolbarContext.page === 'controls'
                  ? `.camera-toolbar-${cameraNavigation.mode === 'fly' ? 'navigation' : cameraContextFocusPage}-trigger`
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
    } else if (activeToolbarContextType === 'rule') {
      closeRuleContext(restoreFocus);
    } else if (activeToolbarContextType === 'brush' || activeToolbarContextType === 'selection'
      || activeToolbarContextType === 'camera') {
      closeToolContext(restoreFocus);
    } else if (
      activeToolbarContextType === 'visual-presets'
      || activeToolbarContextType === 'visual-timing'
    ) {
      closeVisualContext(restoreFocus);
    }
  }, [
    activeToolbarContextType,
    closeToolContext,
    closeRandomizeContext,
    closeRuleContext,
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
              birth={rule.birth}
              maxNeighborCount={getActiveRuleNeighborCount(
                ruleNeighborhoodMask,
              )}
              neighborhoodOptions={ruleToolbarNeighborhoodOptions}
              page={toolbarContext.page}
              presets={ruleToolbarPresets}
              selectedNeighborhoodId={ruleNeighborhood}
              stateCount={rule.stateCount}
              survival={rule.survival}
              onBirthChange={(counts) => {
                setBirthCounts(counts as RuleNeighborCount[]);
              }}
              onNeighborhoodChange={selectNeighborhood}
              onPresetSelect={(preset) => {
                selectRulePreset(
                  createInstrumentRulePreset(preset),
                  createInstrumentRulePresetSource(preset),
                );
              }}
              onRequestClose={closeRuleContext}
              onStateCountChange={setRuleStateCount}
              onSurvivalChange={(counts) => {
                setSurvivalCounts(counts as RuleNeighborCount[]);
              }}
            />
          </motion.div>
        ) : toolbarContext?.type === 'brush' ? (
          <motion.div
            key={`brush-${toolbarContext.page}`}
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <BrushToolbarContext
              autoFocus={toolContextAutoFocus}
              brushSize={brushSize}
              continuous={brushApplicationMode === 'continuous'}
              maxBrushSize={MAX_BRUSH_SIZE_CELLS}
              page={toolbarContext.page}
              patternBounds={brushPatternBounds}
              selectedTip={brushShape}
              tipOptions={BRUSH_TIP_OPTIONS}
              onBrushSizeChange={setBrushSize}
              onContinuousChange={(continuous) => {
                setBrushApplicationMode(continuous ? 'continuous' : 'stroke');
              }}
              onOpenTip={(autoFocus) => openBrushPage('tip', autoFocus)}
              onRequestClose={closeToolContext}
              onReturnToControls={returnToBrushControls}
              onTipChange={selectBrushTip}
            />
          </motion.div>
        ) : toolbarContext?.type === 'selection' ? (
          <motion.div
            key="selection"
            animate={{ opacity: 1 }}
            className="panel-toolbar-page"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={activeToolbarPageTransition}
          >
            <SelectionToolbarContext
              canClear={hasSelection}
              onClear={clearSelection}
              onRequestClose={closeToolContext}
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
              autoFocus={toolContextAutoFocus}
              page={toolbarContext.page}
              mode={cameraNavigation.mode}
              speed={cameraNavigation.speed}
              onModeChange={setCameraMode}
              onSpeedChange={setFlyCameraSpeed}
              projection={landscapeCameraProjection}
              onProjectionChange={setLandscapeCameraProjection}
              onOpenPage={openCameraPage}
              onReturnToControls={returnToCameraControls}
              onReset={resetLandscapeCamera}
              onRequestClose={closeToolContext}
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

              <div className="toolbar-button-slot canvas-tools-toolbar-slot">
                {displayMode === 'landscape' ? (
                  <CameraToolbarControl
                    buttonRef={toolsButtonRef}
                    mode={cameraNavigation.mode}
                    onContextMenu={openCameraContext}
                    onExpandedChange={handleToolsExpandedChange}
                    onModeChange={setCameraMode}
                  />
                ) : (
                  <CanvasToolToolbarControl
                    buttonRef={toolsButtonRef}
                    tool={activeCanvasTool}
                    onBrushContextMenu={openBrushContext}
                    onExpandedChange={handleToolsExpandedChange}
                    onSelectionContextMenu={openSelectionContext}
                    onToolChange={setActiveCanvasTool}
                  />
                )}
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
