import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type TransitionEvent,
  type UIEvent,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { InstrumentMode } from '../constants/instrumentModes';
import { useInstrumentModeStore } from '../state/useInstrumentModeStore';
import { useInstrumentStore } from '../state/useInstrumentStore';
import { useUiStore, type ControlPanelScreen } from '../state/useUiStore';
import type { PatternCatalogueRole } from './components/domain/patterns/patternCatalogueRoles';
import { usePanelScreenScroll } from './hooks/usePanelScreenScroll';
import { useSeedDesignerPreviewSession } from './hooks/useSeedDesignerPreviewSession';
import { PanelToolbar } from './PanelToolbar';
import { BrushDesignerScreen } from './screens/BrushDesignerScreen';
import { ControlsScreen } from './screens/ControlsScreen';
import { HomeScreenScaffold } from './screens/HomeScreenScaffold';
import { PatternCatalogueScreen } from './screens/PatternCatalogueScreen';
import { RandomizerScreen } from './screens/RandomizerScreen';
import { RuleConfigScreen } from './screens/RuleConfigScreen';
import { SceneEditorScreen } from './screens/SceneEditorScreen';
import { SeedDesignerScreen } from './screens/SeedDesignerScreen';
import { SnapshotsScreen } from './screens/SnapshotsScreen';
import { VisualCustomizationScreen } from './screens/VisualCustomizationScreen';
import { VolumeControlsScreen } from './screens/VolumeControlsScreen';
import { VolumeRandomizerScreen } from './screens/VolumeRandomizerScreen';
import { VolumeRuleConfigScreen } from './screens/VolumeRuleConfigScreen';
import { VolumeSeedDesignerScreen } from './screens/VolumeSeedDesignerScreen';
import { VolumeVisualCustomizationScreen } from './screens/VolumeVisualCustomizationScreen';
import { VolumePanelToolbar } from './VolumePanelToolbar';
import './ControlPanel.css';

type ScreenDirection = 'forward' | 'back';
type SeedDesignerReturnRoute =
  | { screen: 'home' }
  | {
      role: PatternCatalogueRole;
      screen: 'pattern-catalogue';
    };

const screenTransition = { duration: 0.2, ease: 'easeOut' as const };
const panelLayoutTransition = { duration: 0.24, ease: 'easeOut' as const };
const screenVariants = {
  initial: (direction: ScreenDirection) => ({
    opacity: 0,
    x: direction === 'back' ? -18 : 18,
  }),
  animate: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: ScreenDirection) => ({
    opacity: 0,
    x: direction === 'back' ? 18 : -18,
  }),
};

export function ControlPanel() {
  const homeScrollElementsRef = useRef<Record<InstrumentMode, HTMLDivElement | null>>({
    '2d': null,
    '3d': null,
  });
  const homeScrollTopsRef = useRef<Record<InstrumentMode, number>>({
    '2d': 0,
    '3d': 0,
  });
  const [isRendered, setIsRendered] = useState(
    () =>
      useUiStore.getState().isControlPanelOpen ||
      useUiStore.getState().controlPanelMode === 'docked',
  );
  const [isClosing, setIsClosing] = useState(false);
  const [panelToolbarElement, setPanelToolbarElement] =
    useState<HTMLDivElement | null>(null);
  const [panelToolbarHeight, setPanelToolbarHeight] = useState<number>();
  const [screenDirection, setScreenDirection] = useState<ScreenDirection>('forward');
  const [patternCatalogueRole, setPatternCatalogueRole] =
    useState<PatternCatalogueRole>('browse');
  const [seedDesignerReturnRoute, setSeedDesignerReturnRoute] =
    useState<SeedDesignerReturnRoute>({ screen: 'home' });
  const instrumentMode = useInstrumentModeStore(
    (state) => state.instrumentMode,
  );
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const screen = useUiStore((state) => state.activePanelScreen);
  const controlPanelMode = useUiStore((state) => state.controlPanelMode);
  const isDocked = controlPanelMode === 'docked';
  const isToolbarOnly = controlPanelMode === 'undocked-toolbar';
  const isOpen = useUiStore((state) => state.isControlPanelOpen);
  const setActivePanelScreen = useUiStore((state) => state.setActivePanelScreen);
  const setControlPanelOpen = useUiStore((state) => state.setControlPanelOpen);
  const prefersReducedMotion = useReducedMotion();
  const activeScreenTransition = prefersReducedMotion ? { duration: 0 } : screenTransition;
  const activePanelLayoutTransition = prefersReducedMotion
    ? { duration: 0 }
    : panelLayoutTransition;
  const isPanelVisible = isOpen || isDocked;
  const isPanelBodyVisible = isPanelVisible && !isToolbarOnly;
  const isUnavailableBrushScreen = displayMode === 'spatial' && instrumentMode === '2d' && (
    screen === 'brush-designer'
    || (screen === 'pattern-catalogue' && (
      patternCatalogueRole === 'brush' || patternCatalogueRole === 'brush-designer'
    ))
  );
  const isUnavailableSceneScreen = screen === 'scene-editor' && displayMode !== 'spatial';
  const renderedScreen =
    isUnavailableBrushScreen || isUnavailableSceneScreen || (
      instrumentMode === '3d'
      && screen !== 'home'
      && screen !== 'controls'
      && screen !== 'randomizer'
      && screen !== 'rule-config'
      && screen !== 'seed-designer'
      && screen !== 'snapshots'
      && screen !== 'visual-customization'
    )
      ? 'home'
      : screen;
  const seedDesignerPreviewRequested =
    isPanelBodyVisible
    && instrumentMode === '2d'
    && (
      renderedScreen === 'seed-designer'
      || (
        renderedScreen === 'pattern-catalogue'
        && patternCatalogueRole === 'seed-designer'
      )
    );

  useSeedDesignerPreviewSession(seedDesignerPreviewRequested);

  useLayoutEffect(() => {
    if (!panelToolbarElement) {
      return undefined;
    }

    const updateToolbarHeight = () => {
      const nextHeight = panelToolbarElement.offsetHeight;
      setPanelToolbarHeight((currentHeight) => (
        currentHeight !== undefined
        && Math.abs(currentHeight - nextHeight) < 0.1
          ? currentHeight
          : nextHeight
      ));
    };
    const resizeObserver = new ResizeObserver(updateToolbarHeight);

    updateToolbarHeight();
    resizeObserver.observe(panelToolbarElement);
    return () => resizeObserver.disconnect();
  }, [panelToolbarElement]);

  useEffect(() => {
    if (!isOpen || (isRendered && !isClosing)) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      setIsClosing(false);
      if (!isRendered) {
        setIsRendered(true);
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [isClosing, isOpen, isRendered]);

  const {
    contentRef: setActiveHomeScrollElement,
    scrollbar: homeScrollbar,
  } = usePanelScreenScroll();

  const rememberHomeScrollTopValue = useCallback((
    mode: InstrumentMode,
    scrollTop: number,
  ) => {
    homeScrollTopsRef.current[mode] = Math.max(0, scrollTop);
  }, []);

  const captureHomeScrollTop = useCallback(() => {
    const element = homeScrollElementsRef.current[instrumentMode];
    if (element) {
      rememberHomeScrollTopValue(instrumentMode, element.scrollTop);
    }
  }, [instrumentMode, rememberHomeScrollTopValue]);

  const setHomeScrollElement = useCallback((
    mode: InstrumentMode,
    element: HTMLDivElement | null,
  ) => {
    if (!element) {
      return undefined;
    }

    homeScrollElementsRef.current[mode] = element;
    element.scrollTop = homeScrollTopsRef.current[mode];

    if (useInstrumentModeStore.getState().instrumentMode === mode) {
      setActiveHomeScrollElement(element);
    }

    return () => {
      if (homeScrollElementsRef.current[mode] !== element) {
        return;
      }

      homeScrollElementsRef.current[mode] = null;

      if (useInstrumentModeStore.getState().instrumentMode === mode) {
        setActiveHomeScrollElement(null);
      }
    };
  }, [setActiveHomeScrollElement]);

  const set2dHomeScrollElement = useCallback((element: HTMLDivElement | null) => {
    return setHomeScrollElement('2d', element);
  }, [setHomeScrollElement]);

  const set3dHomeScrollElement = useCallback((element: HTMLDivElement | null) => {
    return setHomeScrollElement('3d', element);
  }, [setHomeScrollElement]);

  const remember2dHomeScrollTop = useCallback((event: UIEvent<HTMLDivElement>) => {
    rememberHomeScrollTopValue('2d', event.currentTarget.scrollTop);
  }, [rememberHomeScrollTopValue]);

  const remember3dHomeScrollTop = useCallback((event: UIEvent<HTMLDivElement>) => {
    rememberHomeScrollTopValue('3d', event.currentTarget.scrollTop);
  }, [rememberHomeScrollTopValue]);

  useLayoutEffect(() => {
    if (renderedScreen !== 'home') {
      return;
    }

    const element = homeScrollElementsRef.current[instrumentMode];

    if (!element) {
      return;
    }

    const scrollTop = homeScrollTopsRef.current[instrumentMode];
    element.scrollTop = scrollTop;

    const frame = requestAnimationFrame(() => {
      element.scrollTop = scrollTop;
    });

    return () => cancelAnimationFrame(frame);
  }, [instrumentMode, renderedScreen]);

  useEffect(() => {
    if (useUiStore.getState().activePanelScreen !== 'snapshots') {
      setActivePanelScreen('home');
    }
  }, [instrumentMode, setActivePanelScreen]);

  const navigateToScreen = useCallback((nextScreen: ControlPanelScreen, direction: ScreenDirection) => {
    if (screen === 'home' && nextScreen !== 'home') {
      captureHomeScrollTop();
    }

    setScreenDirection(direction);
    setActivePanelScreen(nextScreen);
  }, [captureHomeScrollTop, screen, setActivePanelScreen]);

  const finishClose = useCallback(() => {
    setIsClosing(false);
    setIsRendered(false);
    setScreenDirection('forward');
  }, []);

  useEffect(() => {
    if (!isRendered || isDocked) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      setIsClosing(false);
      setControlPanelOpen(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [isDocked, isRendered, setControlPanelOpen]);

  useEffect(() => {
    if (!isClosing) {
      return;
    }

    const fallback = window.setTimeout(() => {
      finishClose();
    }, 260);

    return () => window.clearTimeout(fallback);
  }, [finishClose, isClosing]);

  const openPanel = useCallback(() => {
    setIsClosing(false);
    setIsRendered(true);

    if (isRendered) {
      setControlPanelOpen(true);
    }
  }, [isRendered, setControlPanelOpen]);

  const closePanel = useCallback(() => {
    if (isDocked) {
      return;
    }

    if (screen === 'home') {
      captureHomeScrollTop();
    }

    setIsClosing(true);
    setControlPanelOpen(false);
  }, [captureHomeScrollTop, isDocked, screen, setControlPanelOpen]);

  const togglePanel = useCallback(() => {
    if (isRendered && isOpen && !isClosing) {
      closePanel();
      return;
    }

    openPanel();
  }, [closePanel, isClosing, isOpen, isRendered, openPanel]);

  useEffect(() => {
    let controlOnly = false;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Control') {
        controlOnly = !event.repeat && !isTextEntryTarget(event.target);
        return;
      }

      if (event.ctrlKey) {
        controlOnly = false;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key !== 'Control') {
        return;
      }

      if (controlOnly) {
        event.preventDefault();
        togglePanel();
      }

      controlOnly = false;
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
    };
  }, [togglePanel]);

  const openRuleConfig = () => {
    navigateToScreen('rule-config', 'forward');
  };

  const openRandomizer = () => {
    navigateToScreen('randomizer', 'forward');
  };

  const openSeedDesigner = () => {
    setSeedDesignerReturnRoute({ screen: 'home' });
    navigateToScreen('seed-designer', 'forward');
  };

  const openSeedDesignerFromCatalogue = () => {
    setSeedDesignerReturnRoute({
      role: patternCatalogueRole,
      screen: 'pattern-catalogue',
    });
    navigateToScreen('seed-designer', 'forward');
  };

  const openBrushDesigner = () => {
    navigateToScreen('brush-designer', 'forward');
  };

  const openVisualCustomization = () => {
    navigateToScreen('visual-customization', 'forward');
  };

  const openSceneEditor = () => {
    navigateToScreen('scene-editor', 'forward');
  };

  const openControls = () => {
    navigateToScreen('controls', 'forward');
  };

  const openSnapshots = () => {
    navigateToScreen('snapshots', 'forward');
  };

  const openPatternCatalogue = () => {
    setPatternCatalogueRole('browse');
    navigateToScreen('pattern-catalogue', 'forward');
  };

  const openSeedPatternCatalogue = () => {
    setPatternCatalogueRole('seed');
    navigateToScreen('pattern-catalogue', 'forward');
  };

  const openSeedDesignerPatternCatalogue = () => {
    setPatternCatalogueRole('seed-designer');
    navigateToScreen('pattern-catalogue', 'forward');
  };

  const openBrushPatternCatalogue = () => {
    setPatternCatalogueRole('brush');
    navigateToScreen('pattern-catalogue', 'forward');
  };

  const openBrushDesignerPatternCatalogue = () => {
    setPatternCatalogueRole('brush-designer');
    navigateToScreen('pattern-catalogue', 'forward');
  };

  const goBack = () => {
    navigateToScreen('home', 'back');
  };

  const goBackFromSeedDesigner = () => {
    if (seedDesignerReturnRoute.screen === 'pattern-catalogue') {
      setPatternCatalogueRole(seedDesignerReturnRoute.role);
    }

    navigateToScreen(seedDesignerReturnRoute.screen, 'back');
  };

  const goBackFromPatternCatalogue = () => {
    navigateToScreen(
      patternCatalogueRole === 'seed-designer'
        ? 'seed-designer'
        : patternCatalogueRole === 'brush-designer'
          ? 'brush-designer'
          : 'home',
      'back',
    );
  };

  const handlePanelTransitionEnd = (event: TransitionEvent<HTMLElement>) => {
    if (event.propertyName !== 'transform' || !isClosing) {
      return;
    }

    finishClose();
  };

  return (
    <>
      <button
        type="button"
        className="controls-toggle"
        aria-expanded={isPanelVisible}
        aria-controls="transport-panel"
        aria-label="Open controls"
        hidden={isDocked}
        onClick={openPanel}
      />

      {(isRendered || isDocked) && (
        <section
          id="transport-panel"
          className={`control-panel ${isPanelVisible ? 'is-open' : ''} ${
            isDocked ? 'is-docked' : ''
          } ${
            isToolbarOnly ? 'is-toolbar-only' : ''
          }`}
          aria-label="Instrument controls"
          style={panelToolbarHeight === undefined
            ? undefined
            : ({
                '--panel-toolbar-current-height': `${panelToolbarHeight}px`,
              } as CSSProperties)}
          onTransitionEnd={handlePanelTransitionEnd}
        >
          <motion.div
            className="control-panel-frame"
            layout
            transition={activePanelLayoutTransition}
          >
            <div className="panel-toolbar-spacer" aria-hidden="true" />
            <motion.div
              animate={isToolbarOnly
                ? {
                    clipPath: 'inset(0 0 100% 0)',
                    opacity: 0,
                  }
                : {
                    clipPath: 'inset(0 0 0% 0)',
                    opacity: 1,
                  }}
              aria-hidden={isToolbarOnly}
              className="control-panel-body"
              inert={isToolbarOnly ? true : undefined}
              initial={false}
              layout
              transition={activePanelLayoutTransition}
            >
              <motion.div
                className="control-panel-screen-stage overlay-scrollbar-host"
                layout
                transition={activePanelLayoutTransition}
              >
                <AnimatePresence initial={false} custom={screenDirection} mode="popLayout">
                  <motion.div
                    key={renderedScreen}
                    layout
                    className={`control-panel-content screen-${renderedScreen} has-inner-overlay-scrollbar`}
                    custom={screenDirection}
                    variants={screenVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={activeScreenTransition}
                  >
                    {renderedScreen === 'home' && (
                      <HomeScreenScaffold
                        scrollbar={homeScrollbar}
                        scrollRef={instrumentMode === '2d'
                          ? set2dHomeScrollElement
                          : set3dHomeScrollElement}
                        onBrushDesignerOpen={openBrushDesigner}
                        onBrushPatternCatalogueOpen={openBrushPatternCatalogue}
                        onContentScroll={instrumentMode === '2d'
                          ? remember2dHomeScrollTop
                          : remember3dHomeScrollTop}
                        onSeedDesignerOpen={openSeedDesigner}
                        onVisualCustomizationOpen={openVisualCustomization}
                        onSceneEditorOpen={openSceneEditor}
                        onRandomizerOpen={openRandomizer}
                        onPatternCatalogueOpen={openPatternCatalogue}
                        onSeedPatternCatalogueOpen={openSeedPatternCatalogue}
                        onRuleConfigOpen={openRuleConfig}
                        onControlsOpen={openControls}
                        onSnapshotsOpen={openSnapshots}
                      />
                    )}
                    {instrumentMode === '2d' && renderedScreen === 'randomizer' && (
                      <RandomizerScreen onBack={goBack} />
                    )}
                    {instrumentMode === '2d' && renderedScreen === 'rule-config' && (
                      <RuleConfigScreen onBack={goBack} />
                    )}
                    {instrumentMode === '2d' && renderedScreen === 'seed-designer' && (
                      <SeedDesignerScreen
                        onBack={goBackFromSeedDesigner}
                        onPatternCatalogueOpen={openSeedDesignerPatternCatalogue}
                      />
                    )}
                    {instrumentMode === '2d' && renderedScreen === 'brush-designer' && (
                      <BrushDesignerScreen
                        onBack={goBack}
                        onPatternCatalogueOpen={openBrushDesignerPatternCatalogue}
                      />
                    )}
                    {instrumentMode === '2d' && renderedScreen === 'pattern-catalogue' && (
                      <PatternCatalogueScreen
                        onBack={goBackFromPatternCatalogue}
                        onSeedDesignerOpen={openSeedDesignerFromCatalogue}
                        role={patternCatalogueRole}
                      />
                    )}
                    {renderedScreen === 'snapshots' && (
                      <SnapshotsScreen onBack={goBack} />
                    )}
                    {instrumentMode === '2d' && renderedScreen === 'visual-customization' && (
                      <VisualCustomizationScreen onBack={goBack} />
                    )}
                    {instrumentMode === '2d' && renderedScreen === 'scene-editor' && (
                      <SceneEditorScreen onBack={goBack} />
                    )}
                    {instrumentMode === '2d' && renderedScreen === 'controls' && (
                      <ControlsScreen onBack={goBack} />
                    )}
                    {instrumentMode === '3d' && renderedScreen === 'controls' && (
                      <VolumeControlsScreen onBack={goBack} />
                    )}
                    {instrumentMode === '3d' && renderedScreen === 'randomizer' && (
                      <VolumeRandomizerScreen onBack={goBack} />
                    )}
                    {instrumentMode === '3d' && renderedScreen === 'rule-config' && (
                      <VolumeRuleConfigScreen onBack={goBack} />
                    )}
                    {instrumentMode === '3d' && renderedScreen === 'seed-designer' && (
                      <VolumeSeedDesignerScreen onBack={goBack} />
                    )}
                    {instrumentMode === '3d' && renderedScreen === 'visual-customization' && (
                      <VolumeVisualCustomizationScreen onBack={goBack} />
                    )}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </motion.div>
          </motion.div>

          <div ref={setPanelToolbarElement} className="panel-toolbar-overlay">
            {instrumentMode === '3d'
              ? (
                  <VolumePanelToolbar
                    controlPanelMode={controlPanelMode}
                    onClose={closePanel}
                  />
                )
              : (
                  <PanelToolbar
                    key={displayMode}
                    controlPanelMode={controlPanelMode}
                    onClose={closePanel}
                  />
                )}
          </div>
        </section>
      )}
    </>
  );
}

function isTextEntryTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const textEntryTarget = target.closest('input, textarea, [contenteditable="true"]');

  if (textEntryTarget instanceof HTMLTextAreaElement) {
    return true;
  }

  if (textEntryTarget instanceof HTMLInputElement) {
    return isTextInputType(textEntryTarget.type);
  }

  return textEntryTarget !== null;
}

function isTextInputType(type: string) {
  return [
    '',
    'date',
    'datetime-local',
    'email',
    'month',
    'number',
    'password',
    'search',
    'tel',
    'text',
    'time',
    'url',
    'week',
  ].includes(type);
}
