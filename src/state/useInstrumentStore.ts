import { create } from 'zustand';
import type { InstrumentSessionSnapshotSource } from './snapshots/snapshotTypes';
import { createBrushSlice } from './instrument/brushSlice';
import { createCanvasSlice } from './instrument/canvasSlice';
import { createDisplaySlice } from './instrument/displaySlice';
import { createGridSlice } from './instrument/gridSlice';
import type {
  InstrumentState,
  InstrumentStore,
} from './instrument/instrumentTypes';
import { createLineageSlice } from './instrument/lineageSlice';
import { createRuleSlice } from './instrument/ruleSlice';
import { createSeedSlice } from './instrument/seedSlice';
import { notifyInstrumentSnapshotCaptured } from './instrument/snapshotCapture';
import { cancelPendingPatternPayload } from './patternPayloadActions';
import { createTransportSlice } from './instrument/transportSlice';
import { createVisualSlice } from './instrument/visualSlice';

export type {
  BrushApplicationMode,
  InstrumentActions,
  InstrumentState,
  InstrumentStore,
} from './instrument/instrumentTypes';
export {
  selectHasMultipleLineages,
  selectIndexedLineageControlsAvailable,
  selectLineageColorsActive,
  selectLineageMode,
  selectLineagesEnabled,
  selectLivingCellColorsVisible,
  selectMaximumActiveRuleStateCount,
  selectScenePlain,
} from './instrument/selectors';
export {
  setInstrumentSnapshotCaptureListener,
} from './instrument/snapshotCapture';

export const useInstrumentStore = create<InstrumentStore>((set, get, store) => ({
  ...createTransportSlice(set, get, store),
  ...createCanvasSlice(set, get, store),
  ...createGridSlice(set, get, store),
  ...createDisplaySlice(set, get, store),
  ...createRuleSlice(set, get, store),
  ...createSeedSlice(set, get, store),
  ...createBrushSlice(set, get, store),
  ...createLineageSlice(set, get, store),
  ...createVisualSlice(set, get, store),
}));

export function applyInstrumentRandomizerPatch(
  source: InstrumentSessionSnapshotSource,
  createPatch: (state: InstrumentState) => Partial<InstrumentState>,
) {
  if (source === 'instrument-randomizer' || source === 'seed-randomizer') {
    cancelPendingPatternPayload('seed');
  }

  useInstrumentStore.setState((state) => createPatch(state));
  notifyInstrumentSnapshotCaptured('2d', source);
}
