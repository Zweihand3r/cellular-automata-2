import { useCallback, useEffect, useState, type TransitionEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PanelToolbar } from './PanelToolbar';
import { BrushDesignerScreen } from './screens/BrushDesignerScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RulePresetsScreen } from './screens/RulePresetsScreen';
import { SeedDesignerScreen } from './screens/SeedDesignerScreen';
import { VisualCustomizationScreen } from './screens/VisualCustomizationScreen';
import './ControlPanel.css';

export type ControlPanelScreen =
  | 'home'
  | 'rule-presets'
  | 'seed-designer'
  | 'brush-designer'
  | 'visual-customization';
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
  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [screen, setScreen] = useState<ControlPanelScreen>('home');
  const [screenDirection, setScreenDirection] = useState<ScreenDirection>('forward');
  const prefersReducedMotion = useReducedMotion();
  const activeScreenTransition = prefersReducedMotion ? { duration: 0 } : screenTransition;

  const finishClose = useCallback(() => {
    setIsClosing(false);
    setIsRendered(false);
    setScreen('home');
    setScreenDirection('forward');
  }, []);

  useEffect(() => {
    if (!isRendered) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      setIsClosing(false);
      setIsOpen(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [isRendered]);

  useEffect(() => {
    if (!isClosing) {
      return;
    }

    const fallback = window.setTimeout(() => {
      finishClose();
    }, 260);

    return () => window.clearTimeout(fallback);
  }, [finishClose, isClosing]);

  const openPanel = () => {
    setIsRendered(true);
  };

  const closePanel = () => {
    setIsClosing(true);
    setIsOpen(false);
  };

  const openRulePresets = () => {
    setScreenDirection('forward');
    setScreen('rule-presets');
  };

  const openSeedDesigner = () => {
    setScreenDirection('forward');
    setScreen('seed-designer');
  };

  const openBrushDesigner = () => {
    setScreenDirection('forward');
    setScreen('brush-designer');
  };

  const openVisualCustomization = () => {
    setScreenDirection('forward');
    setScreen('visual-customization');
  };

  const goBack = () => {
    setScreenDirection('back');
    setScreen('home');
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
        aria-expanded={isOpen}
        aria-controls="transport-panel"
        aria-label="Open controls"
        onClick={openPanel}
      />

      {isRendered && (
        <section
          id="transport-panel"
          className={`control-panel ${isOpen ? 'is-open' : ''}`}
          aria-label="Instrument controls"
          onTransitionEnd={handlePanelTransitionEnd}
        >
          <PanelToolbar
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
                    onRulePresetsOpen={openRulePresets}
                  />
                )}
                {screen === 'rule-presets' && <RulePresetsScreen onBack={goBack} />}
                {screen === 'seed-designer' && <SeedDesignerScreen onBack={goBack} />}
                {screen === 'brush-designer' && <BrushDesignerScreen onBack={goBack} />}
                {screen === 'visual-customization' && (
                  <VisualCustomizationScreen onBack={goBack} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      )}
    </>
  );
}
