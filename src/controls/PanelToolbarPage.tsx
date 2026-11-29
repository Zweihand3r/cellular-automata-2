import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { usePanelToolbarTransition } from './hooks/usePanelToolbarTransition';
import './PanelToolbarPage.css';

/**
 * One page of a panel toolbar. Pages are keyed children of the toolbar's
 * AnimatePresence and cross-fade in the same grid cell.
 */
export function PanelToolbarPage({ children }: { children: ReactNode }) {
  const transition = usePanelToolbarTransition();

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="panel-toolbar-page"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}
