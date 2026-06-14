import type { ReactNode } from 'react';
import { ArrowLeft, Eraser, Pause, Play, Shuffle, Sprout, X } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { useInstrumentStore } from '../state/useInstrumentStore';

type PanelToolbarProps = {
  canGoBack: boolean;
  onBack: () => void;
  onClose: () => void;
};

export function PanelToolbar({ canGoBack, onBack, onClose }: PanelToolbarProps) {
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const togglePlaying = useInstrumentStore((state) => state.togglePlaying);
  const randomize = useInstrumentStore((state) => state.randomize);
  const randomizeInstrument = useInstrumentStore((state) => state.randomizeInstrument);
  const clearCanvas = useInstrumentStore((state) => state.clearCanvas);
  const prefersReducedMotion = useReducedMotion();
  const PlayStateIcon = isPlaying ? Pause : Play;
  const buttonMotion = prefersReducedMotion
    ? {
        initial: false,
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 1, scale: 1 },
        transition: { duration: 0 },
      }
    : {
        initial: { opacity: 0, scale: 0.72 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.72 },
        transition: { duration: 0.16, ease: 'easeOut' as const },
      };
  const layoutTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: 'easeOut' as const };

  return (
    <LayoutGroup id="panel-toolbar">
      <div className="panel-toolbar" aria-label="Panel actions">
        <div className="panel-toolbar-cluster">
          <AnimatePresence initial={false} mode="popLayout">
            {canGoBack && (
              <motion.div
                key="back"
                layout
                className="toolbar-button-slot"
                {...buttonMotion}
              >
                <IconButton
                  label="Back"
                  onClick={onBack}
                >
                  <ArrowLeft size={18} strokeWidth={2.25} />
                </IconButton>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div layout className="toolbar-button-slot" transition={layoutTransition}>
            <IconButton
              label={isPlaying ? 'Pause simulation' : 'Play simulation'}
              onClick={togglePlaying}
            >
              <PlayStateIcon size={18} strokeWidth={2.25} />
            </IconButton>
          </motion.div>

          <motion.div layout className="toolbar-button-slot" transition={layoutTransition}>
            <IconButton
              label="Randomize instrument"
              onClick={randomizeInstrument}
            >
              <Shuffle size={18} strokeWidth={2.25} />
            </IconButton>
          </motion.div>

          <motion.div layout className="toolbar-button-slot" transition={layoutTransition}>
            <IconButton
              label="Re-seed canvas"
              onClick={randomize}
            >
              <Sprout size={18} strokeWidth={2.25} />
            </IconButton>
          </motion.div>

          <motion.div layout className="toolbar-button-slot" transition={layoutTransition}>
            <IconButton
              label="Clear canvas"
              onClick={clearCanvas}
            >
              <Eraser size={18} strokeWidth={2.25} />
            </IconButton>
          </motion.div>
        </div>

        <motion.div layout className="toolbar-button-slot" transition={layoutTransition}>
          <IconButton
            label="Close controls"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.25} />
          </IconButton>
        </motion.div>
      </div>
    </LayoutGroup>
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
