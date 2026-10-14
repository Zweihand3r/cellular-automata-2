import { SELECTION_PREVIEW_INTERVAL_MS } from '../../../constants/selection';
import {
  equalGridRects,
  type GridRect,
  type GridStateRegion,
} from '../../selection/gridSelection';
import type { EngineRef, MutableValueRef } from './engineHookTypes';

type SelectionReadbackOptions = {
  engineRef: EngineRef;
  boundsRef: MutableValueRef<GridRect | null>;
  pendingRef: MutableValueRef<boolean>;
  onCapture: (capture: GridStateRegion) => void;
  onError: (error: string) => void;
};

/** Start only while a selection and its diagnostic preview are visible. */
export function startEngineSelectionReadback({
  engineRef,
  boundsRef,
  pendingRef,
  onCapture,
  onError,
}: SelectionReadbackOptions) {
  let stopped = false;
  let timer: number | null = null;
  let lastCapture: {
    engine: NonNullable<EngineRef['current']>;
    bounds: GridRect;
    revision: number;
  } | null = null;

  const clearTimer = () => {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  };

  const scheduleCapture = () => {
    clearTimer();
    if (!stopped && !document.hidden && boundsRef.current) {
      timer = window.setTimeout(() => void captureSelection(), SELECTION_PREVIEW_INTERVAL_MS);
    }
  };

  const captureSelection = async () => {
    clearTimer();
    const engine = engineRef.current;
    const bounds = boundsRef.current;

    if (stopped || document.hidden || !engine || !bounds) {
      return;
    }

    const revision = engine.getStateRevision();
    if (pendingRef.current || (lastCapture?.engine === engine
      && lastCapture.revision === revision && equalGridRects(lastCapture.bounds, bounds))) {
      scheduleCapture();
      return;
    }

    // The shared guard survives effect restarts, so reads never build up during rapid UI changes.
    pendingRef.current = true;
    const requestedBounds = { ...bounds };
    const isCurrentRequest = () => !stopped && !document.hidden
      && engineRef.current === engine && equalGridRects(boundsRef.current, requestedBounds);

    try {
      const capture = await engine.captureStateRegion(requestedBounds);
      if (isCurrentRequest()) {
        lastCapture = { engine, bounds: requestedBounds, revision };
        onCapture(capture);
      }
    } catch (error) {
      if (isCurrentRequest()) {
        onError(error instanceof Error ? error.message : 'Could not read selected cells.');
      }
    } finally {
      pendingRef.current = false;
      scheduleCapture();
    }
  };

  const handleVisibilityChange = () => {
    clearTimer();
    if (!document.hidden) {
      void captureSelection();
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  void captureSelection();

  return () => {
    stopped = true;
    clearTimer();
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}
