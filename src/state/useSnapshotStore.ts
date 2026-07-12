import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MAX_RANDOMIZER_SNAPSHOTS } from '../constants/snapshots';
import {
  createInstrumentSnapshot,
  createInstrumentSnapshotPatch,
  getInstrumentSnapshotKey,
} from './snapshots/instrumentSnapshot';
import type {
  InstrumentSnapshot,
  InstrumentSnapshotItem,
  InstrumentSessionSnapshotSource,
} from './snapshots/snapshotTypes';
import {
  setInstrumentSnapshotCaptureListener,
  useInstrumentStore,
} from './useInstrumentStore';

const SAVED_SNAPSHOT_STORAGE_KEY = 'ca2-saved-snapshots-v1';

export type SnapshotState = {
  activeSnapshotId: string | null;
  applySnapshotGrid: boolean;
  snapshotItems: InstrumentSnapshotItem[];
};

export type SaveSnapshotResult =
  | { ok: true }
  | { ok: false; reason: 'duplicate-name' | 'empty-name' };

export type SnapshotActions = {
  addClipboardSnapshot: (snapshot: InstrumentSnapshot) => void;
  applyNextSnapshot: () => void;
  applyPreviousSnapshot: () => void;
  applySnapshot: (snapshotId: string) => void;
  captureSnapshot: (source?: InstrumentSessionSnapshotSource) => void;
  clearRandomizerSnapshots: () => void;
  deleteSnapshot: (snapshotId: string) => void;
  saveSnapshot: (name: string) => SaveSnapshotResult;
  setApplySnapshotGrid: (applySnapshotGrid: boolean) => void;
};

export type SnapshotStore = SnapshotState & SnapshotActions;

export const useSnapshotStore = create<SnapshotStore>()(
  persist(
    (set, get) => ({
      activeSnapshotId: null,
      applySnapshotGrid: false,
      snapshotItems: [],
      addClipboardSnapshot: (snapshot) => {
        const item: InstrumentSnapshotItem = {
          id: createSnapshotId(),
          createdAt: Date.now(),
          source: 'clipboard',
          snapshot,
        };

        applySnapshotToInstrument(item.snapshot);
        set((state) => ({
          activeSnapshotId: item.id,
          snapshotItems: [item, ...state.snapshotItems],
        }));
      },
      applyNextSnapshot: () => {
        const state = get();
        const activeIndex = getActiveSnapshotIndex(state);
        const item = activeIndex > 0 ? state.snapshotItems[activeIndex - 1] : undefined;

        if (item) {
          applySnapshotItem(item);
        }
      },
      applyPreviousSnapshot: () => {
        const state = get();
        const activeIndex = getActiveSnapshotIndex(state);
        const targetIndex = activeIndex === -1 ? 0 : activeIndex + 1;
        const item = state.snapshotItems[targetIndex];

        if (item) {
          applySnapshotItem(item);
        }
      },
      applySnapshot: (snapshotId) => {
        const item = get().snapshotItems.find((candidate) => candidate.id === snapshotId);

        if (item) {
          applySnapshotItem(item);
        }
      },
      captureSnapshot: (source = 'quick') => {
        const instrumentState = useInstrumentStore.getState();

        set((state) => addSnapshotItem(state, source, instrumentState));
      },
      clearRandomizerSnapshots: () => {
        set((state) => ({
          activeSnapshotId:
            state.snapshotItems.some(
              (item) =>
                item.id === state.activeSnapshotId &&
                isRandomizerSnapshotSource(item.source),
            )
              ? null
              : state.activeSnapshotId,
          snapshotItems: state.snapshotItems.filter(
            (item) => !isRandomizerSnapshotSource(item.source),
          ),
        }));
      },
      deleteSnapshot: (snapshotId) => {
        set((state) => ({
          activeSnapshotId:
            state.activeSnapshotId === snapshotId ? null : state.activeSnapshotId,
          snapshotItems: state.snapshotItems.filter((item) => item.id !== snapshotId),
        }));
      },
      saveSnapshot: (name) => {
        const instrumentState = useInstrumentStore.getState();
        const result = createSavedSnapshotUpdate(get(), name, instrumentState);

        if (!result.ok) {
          return result;
        }

        set(result.patch);
        return { ok: true };
      },
      setApplySnapshotGrid: (applySnapshotGrid) => {
        set({ applySnapshotGrid });
      },
    }),
    {
      name: SAVED_SNAPSHOT_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        snapshotItems: state.snapshotItems.filter((item) => item.source === 'saved'),
      }),
      merge: (persistedState, currentState) => {
        const persistedSnapshotState = persistedState as Partial<SnapshotState> | undefined;

        return {
          ...currentState,
          snapshotItems: sanitizeSavedSnapshotItems(persistedSnapshotState?.snapshotItems),
        };
      },
    },
  ),
);

setInstrumentSnapshotCaptureListener((source) => {
  useSnapshotStore.getState().captureSnapshot(source);
});

function addSnapshotItem(
  state: SnapshotStore,
  source: InstrumentSessionSnapshotSource,
  instrumentState: ReturnType<typeof useInstrumentStore.getState>,
): Partial<SnapshotState> {
  const snapshot = createInstrumentSnapshot(instrumentState);
  const snapshotId = createSnapshotId();
  const createdAt = Date.now();

  if (source === 'quick') {
    const snapshotKey = getInstrumentSnapshotKey(snapshot);
    const existingItem = state.snapshotItems.find(
      (item) =>
        item.source === 'quick' &&
        getInstrumentSnapshotKey(item.snapshot) === snapshotKey,
    );

    if (existingItem) {
      return {
        activeSnapshotId: existingItem.id,
        snapshotItems: [
          {
            ...existingItem,
            createdAt,
          },
          ...state.snapshotItems.filter((item) => item.id !== existingItem.id),
        ],
      };
    }
  }

  return {
    activeSnapshotId: snapshotId,
    snapshotItems: trimRandomizerSnapshots([
      {
        id: snapshotId,
        createdAt,
        source,
        snapshot,
      },
      ...state.snapshotItems,
    ]),
  };
}

function createSavedSnapshotUpdate(
  state: SnapshotStore,
  name: string,
  instrumentState: ReturnType<typeof useInstrumentStore.getState>,
):
  | { ok: true; patch: Partial<SnapshotState> }
  | { ok: false; reason: 'duplicate-name' | 'empty-name' } {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return { ok: false, reason: 'empty-name' };
  }

  const snapshot = createInstrumentSnapshot(instrumentState);
  const snapshotKey = getInstrumentSnapshotKey(snapshot);
  const createdAt = Date.now();
  const matchingSnapshotItem = state.snapshotItems.find(
    (item) =>
      item.source === 'saved' &&
      getInstrumentSnapshotKey(item.snapshot) === snapshotKey,
  );
  const matchingNameItem = state.snapshotItems.find(
    (item) =>
      item.source === 'saved' &&
      item.name?.trim().toLowerCase() === trimmedName.toLowerCase(),
  );

  if (matchingNameItem && matchingNameItem.id !== matchingSnapshotItem?.id) {
    return { ok: false, reason: 'duplicate-name' };
  }

  const savedItem: InstrumentSnapshotItem = {
    id: matchingSnapshotItem?.id ?? createSnapshotId(),
    createdAt,
    name: trimmedName,
    source: 'saved',
    snapshot,
  };

  return {
    ok: true,
    patch: {
      activeSnapshotId: savedItem.id,
      snapshotItems: [
        savedItem,
        ...state.snapshotItems.filter((item) => item.id !== savedItem.id),
      ],
    },
  };
}

function applySnapshotItem(item: InstrumentSnapshotItem) {
  applySnapshotToInstrument(item.snapshot);
  useSnapshotStore.setState({ activeSnapshotId: item.id });
}

function applySnapshotToInstrument(snapshot: InstrumentSnapshot) {
  const { applySnapshotGrid } = useSnapshotStore.getState();

  useInstrumentStore.setState((state) =>
    createInstrumentSnapshotPatch(snapshot, state.seedApplyToken, {
      applyGrid: applySnapshotGrid,
      gridMetrics: state.gridMetrics,
    }),
  );
}

function getActiveSnapshotIndex(state: SnapshotState) {
  if (!state.activeSnapshotId) {
    return -1;
  }

  return state.snapshotItems.findIndex((item) => item.id === state.activeSnapshotId);
}

function createSnapshotId() {
  return `snapshot-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function trimRandomizerSnapshots(snapshotItems: InstrumentSnapshotItem[]) {
  let randomizerSnapshotCount = 0;

  return snapshotItems.filter((item) => {
    if (!isRandomizerSnapshotSource(item.source)) {
      return true;
    }

    randomizerSnapshotCount += 1;

    return randomizerSnapshotCount <= MAX_RANDOMIZER_SNAPSHOTS;
  });
}

function isRandomizerSnapshotSource(source: InstrumentSnapshotItem['source']) {
  return (
    source === 'instrument-randomizer' ||
    source === 'seed-randomizer' ||
    source === 'seed-reroll' ||
    source === 'visual-randomizer' ||
    source === 'rule-randomizer'
  );
}

function sanitizeSavedSnapshotItems(value: unknown): InstrumentSnapshotItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(isSavedSnapshotItem);
}

function isSavedSnapshotItem(value: unknown): value is InstrumentSnapshotItem {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const item = value as Partial<InstrumentSnapshotItem>;

  return (
    typeof item.id === 'string' &&
    typeof item.createdAt === 'number' &&
    typeof item.name === 'string' &&
    item.source === 'saved' &&
    Boolean(item.snapshot) &&
    typeof item.snapshot === 'object'
  );
}
