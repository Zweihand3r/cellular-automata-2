import { useCallback, useEffect, useState, type TransitionEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useUiStore, type ControlPanelScreen } from '../state/useUiStore';
import { PanelToolbar } from './PanelToolbar';
import { BrushDesignerScreen } from './screens/BrushDesignerScreen';
import { ControlsScreen } from './screens/ControlsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RandomizerScreen } from './screens/RandomizerScreen';
import { RulePresetsScreen } from './screens/RulePresetsScreen';
import { SeedDesignerScreen } from './screens/SeedDesignerScreen';
import { SnapshotsScreen } from './screens/SnapshotsScreen';
import { VisualCustomizationScreen } from './screens/VisualCustomizationScreen';
import './ControlPanel.css';

type ScreenDirection = 'forward' | 'back';

const screenTransition = { duration: 0.2, ease: 'easeOut' as const };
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
  const [isRendered, setIsRendered] = useState(
    () =>
      useUiStore.getState().isControlPanelOpen ||
      useUiStore.getState().isControlPanelDocked,
  );
  const [isClosing, setIsClosing] = useState(false);
  const [screenDirection, setScreenDirection] = useState<ScreenDirection>('forward');
  const screen = useUiStore((state) => state.activePanelScreen);
  const isDocked = useUiStore((state) => state.isControlPanelDocked);
  const isOpen = useUiStore((state) => state.isControlPanelOpen);
  const setActivePanelScreen = useUiStore((state) => state.setActivePanelScreen);
  const setControlPanelOpen = useUiStore((state) => state.setControlPanelOpen);
  const prefersReducedMotion = useReducedMotion();
  const activeScreenTransition = prefersReducedMotion ? { duration: 0 } : screenTransition;
  const isPanelVisible = isOpen || isDocked;

  const navigateToScreen = useCallback((nextScreen: ControlPanelScreen, direction: ScreenDirection) => {
    setScreenDirection(direction);
    setActivePanelScreen(nextScreen);
  }, [setActivePanelScreen]);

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

    setIsClosing(true);
    setControlPanelOpen(false);
  }, [isDocked, setControlPanelOpen]);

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

  const openRulePresets = () => {
    navigateToScreen('rule-presets', 'forward');
  };

  const openRandomizer = () => {
    navigateToScreen('randomizer', 'forward');
  };

  const openSeedDesigner = () => {
    navigateToScreen('seed-designer', 'forward');
  };

  const openBrushDesigner = () => {
    navigateToScreen('brush-designer', 'forward');
  };

  const openVisualCustomization = () => {
    navigateToScreen('visual-customization', 'forward');
  };

  const openControls = () => {
    navigateToScreen('controls', 'forward');
  };

  const openSnapshots = () => {
    navigateToScreen('snapshots', 'forward');
  };

  const goBack = () => {
    navigateToScreen('home', 'back');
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
          }`}
          aria-label="Instrument controls"
          onTransitionEnd={handlePanelTransitionEnd}
        >
          <PanelToolbar
            isDocked={isDocked}
            onClose={closePanel}
          />

          <div className="control-panel-screen-stage">
            <AnimatePresence initial={false} custom={screenDirection}>
              <motion.div
                key={screen}
                className={`control-panel-content screen-${screen}`}
                custom={screenDirection}
                variants={screenVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={activeScreenTransition}
              >
                {screen === 'home' && (
                  <HomeScreen
                    onBrushDesignerOpen={openBrushDesigner}
                    onSeedDesignerOpen={openSeedDesigner}
                    onVisualCustomizationOpen={openVisualCustomization}
                    onRandomizerOpen={openRandomizer}
                    onRulePresetsOpen={openRulePresets}
                    onControlsOpen={openControls}
                    onSnapshotsOpen={openSnapshots}
                  />
                )}
                {screen === 'randomizer' && <RandomizerScreen onBack={goBack} />}
                {screen === 'rule-presets' && <RulePresetsScreen onBack={goBack} />}
                {screen === 'seed-designer' && <SeedDesignerScreen onBack={goBack} />}
                {screen === 'brush-designer' && <BrushDesignerScreen onBack={goBack} />}
                {screen === 'snapshots' && <SnapshotsScreen onBack={goBack} />}
                {screen === 'visual-customization' && (
                  <VisualCustomizationScreen onBack={goBack} />
                )}
                {screen === 'controls' && <ControlsScreen onBack={goBack} />}
              </motion.div>
            </AnimatePresence>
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
