import { create } from 'zustand';
import type { UserPatternId } from '../constants/patterns/patternDefinitions';
import {
  registerUserPattern,
  loadDecodedPattern,
  getLoadedDecodedPatternOrNull,
} from '../simulation/patterns/patternCatalog';
import {
  validatePatternName,
  type UserPatternMetadata,
  type UserPatternData,
} from '../simulation/patterns/userPattern';
import { deleteLibraryEntry, type LibraryEntry } from '../storage/libraryDatabase';
import { listUserPatterns, loadUserPattern, saveUserPattern } from '../storage/userPatternRepository';
import { usePatternCatalogueStore } from './usePatternCatalogueStore';

type UserPatternState = {
  entries: LibraryEntry<UserPatternMetadata>[];
  ready: boolean;
  busy: boolean;
  error: string | null;
  load: () => Promise<void>;
  savePattern: (pattern: UserPatternData, name: string) => Promise<void>;
  rename: (id: UserPatternId, name: string) => Promise<void>;
  remove: (id: UserPatternId) => Promise<void>;
};

let loading: Promise<void> | null = null;

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Could not update the pattern library.';
}

export const useUserPatternStore = create<UserPatternState>((set, get) => ({
  entries: [],
  ready: false,
  busy: false,
  error: null,
  load: () => {
    if (get().ready) return Promise.resolve();
    if (loading) return loading;
    loading = listUserPatterns().then((entries) => {
      for (const entry of entries) registerUserPattern(entry.metadata, () => loadUserPattern(entry.metadata));
      set({ entries, ready: true, error: null });
    }).catch((error) => {
      set({ error: errorMessage(error) });
    })
      .finally(() => { loading = null; });
    return loading;
  },
  savePattern: async (pattern, name) => {
    if (get().busy) throw new Error('A pattern library operation is already in progress.');
    set({ busy: true, error: null });
    try {
      name = validatePatternName(name);
      await get().load();
      if (!get().ready) throw new Error(get().error ?? 'Local storage is unavailable.');
      const metadata = structuredClone(pattern.metadata);
      metadata.definition.name = name;
      const decoded = pattern.decoded;
      const entry = await saveUserPattern(metadata, decoded);
      registerUserPattern(metadata, () => loadUserPattern(metadata), decoded);
      set((state) => ({ entries: [entry, ...state.entries.filter((item) => item.id !== entry.id)] }));
    } catch (error) {
      set({ error: errorMessage(error) });
      throw error;
    } finally {
      set({ busy: false });
    }
  },
  rename: async (id, name) => {
    if (get().busy) throw new Error('A pattern library operation is already in progress.');
    set({ busy: true, error: null });
    try {
      name = validatePatternName(name);
      const original = get().entries.find((entry) => entry.id === id);
      if (!original) throw new Error('Pattern no longer exists in your library.');
      const decoded = await loadDecodedPattern(id);
      const metadata = structuredClone(original.metadata);
      metadata.definition.name = name;
      const entry = await saveUserPattern(metadata, decoded);
      registerUserPattern(metadata, () => loadUserPattern(metadata), decoded);
      set((state) => ({ entries: state.entries.map((item) => item.id === id ? entry : item) }));
    } catch (error) {
      set({ error: errorMessage(error) });
      throw error;
    } finally {
      set({ busy: false });
    }
  },
  remove: async (id) => {
    if (get().busy) throw new Error('A pattern library operation is already in progress.');
    set({ busy: true, error: null });
    try {
      // Retain a session copy for active tools and existing snapshots after library deletion.
      const original = get().entries.find((entry) => entry.id === id);
      if (!original) throw new Error('Pattern no longer exists in your library.');
      const decoded = getLoadedDecodedPatternOrNull(id);
      await deleteLibraryEntry(id);
      if (decoded) registerUserPattern(original.metadata, () => Promise.resolve(decoded), decoded);
      set((state) => ({ entries: state.entries.filter((entry) => entry.id !== id) }));
      usePatternCatalogueStore.setState((state) => ({
        favoritePatternIds: state.favoritePatternIds.filter((value) => value !== id),
        recentPatternIds: state.recentPatternIds.filter((value) => value !== id),
      }));
    } catch (error) {
      set({ error: errorMessage(error) });
      throw error;
    } finally {
      set({ busy: false });
    }
  },
}));
