import { useCallback, useEffect, useState, type ReactNode, type TransitionEvent } from 'react';
import { ArrowLeft, Eraser, Pause, Play, Shuffle, X } from 'lucide-react';
import { AgePresetsScreen } from './screens/AgePresetsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RulePresetsScreen } from './screens/RulePresetsScreen';
import { useInstrumentStore } from '../state/useInstrumentStore';
import './ControlPanel.css';

export type ControlPanelScreen = 'home' | 'rule-presets' | 'age-presets';
type ScreenDirection = 'forward' | 'back';

export function ControlPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [screen, setScreen] = useState<ControlPanelScreen>('home');
  const [screenDirection, setScreenDirection] = useState<ScreenDirection>('forward');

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

  const openAgePresets = () => {
    setScreenDirection('forward');
    setScreen('age-presets');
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
            canGoBack={screen !== 'home'}
            onBack={goBack}
            onClose={closePanel}
          />

          <div
            key={screen}
            className={`control-panel-content screen-${screen} is-${screenDirection}`}
          >
            {screen === 'home' && (
              <HomeScreen
                onAgePresetsOpen={openAgePresets}
                onRulePresetsOpen={openRulePresets}
              />
            )}
            {screen === 'rule-presets' && <RulePresetsScreen />}
            {screen === 'age-presets' && <AgePresetsScreen />}
          </div>
        </section>
      )}
    </>
  );
}

type PanelToolbarProps = {
  canGoBack: boolean;
  onBack: () => void;
  onClose: () => void;
};

function PanelToolbar({ canGoBack, onBack, onClose }: PanelToolbarProps) {
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const togglePlaying = useInstrumentStore((state) => state.togglePlaying);
  const randomizeInstrument = useInstrumentStore((state) => state.randomizeInstrument);
  const clearCanvas = useInstrumentStore((state) => state.clearCanvas);
  const PlayStateIcon = isPlaying ? Pause : Play;

  return (
    <div className="panel-toolbar" aria-label="Panel actions">
      <div className="panel-toolbar-cluster">
        {canGoBack && (
          <IconButton
            label="Back"
            onClick={onBack}
          >
            <ArrowLeft size={18} strokeWidth={2.25} />
          </IconButton>
        )}

        <IconButton
          label={isPlaying ? 'Pause simulation' : 'Play simulation'}
          onClick={togglePlaying}
        >
          <PlayStateIcon size={18} strokeWidth={2.25} />
        </IconButton>

        <IconButton
          label="Randomize instrument"
          onClick={randomizeInstrument}
        >
          <Shuffle size={18} strokeWidth={2.25} />
        </IconButton>

        <IconButton
          label="Clear canvas"
          onClick={clearCanvas}
        >
          <Eraser size={18} strokeWidth={2.25} />
        </IconButton>
      </div>

      <IconButton
        label="Close controls"
        onClick={onClose}
      >
        <X size={18} strokeWidth={2.25} />
      </IconButton>
    </div>
  );
}

type IconButtonProps = {
  children: ReactNode;
  label: string;
  onClick: () => void;
};

function IconButton({ children, label, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={label}
      data-tooltip={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
