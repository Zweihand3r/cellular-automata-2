import type { AutomataEngine } from '../AutomataEngine';
import type { GridRect, GridStateRegion } from '../../selection/gridSelection';

/** Manual captures reserve the next read; preview polling never builds a queue. */
export function createSelectionReadbackGate() {
  let pending: Promise<GridStateRegion> | null = null;
  let manualRequested = false;
  const read = (engine: AutomataEngine, bounds: GridRect) => {
    const request = engine.captureStateRegion(bounds);
    pending = request;
    return request.finally(() => { if (pending === request) pending = null; });
  };
  return {
    get busy() { return pending !== null || manualRequested; },
    preview: read,
    async fresh<T>(capture: (captureRegion: typeof read) => Promise<T>): Promise<T> {
      if (manualRequested) throw new Error('A selection capture is already in progress.');
      manualRequested = true;
      try {
        await pending?.catch(() => undefined);
        return await capture(read);
      } finally {
        manualRequested = false;
      }
    },
  };
}
export type SelectionReadbackGate = ReturnType<typeof createSelectionReadbackGate>;
