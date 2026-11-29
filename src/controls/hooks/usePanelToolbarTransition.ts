import { useReducedMotion } from 'motion/react';

const PAGE_TRANSITION = { duration: 0.14, ease: 'easeOut' as const };
const REDUCED_MOTION_TRANSITION = { duration: 0 };

/** Shared by panel toolbar pages and the toolbar's own layout animation. */
export function usePanelToolbarTransition() {
  return useReducedMotion() ? REDUCED_MOTION_TRANSITION : PAGE_TRANSITION;
}
