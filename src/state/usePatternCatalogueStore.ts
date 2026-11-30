import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  PatternCategory,
  PatternId,
  PatternTag,
} from '../constants/patterns/patternDefinitions';
import { isPatternId } from '../simulation/patterns/patternCatalog';

export const MAX_RECENT_PATTERNS = 15;

export type PatternRulePolicy = 'current' | 'documented';
export type PatternCatalogueCollectionFilter = 'all' | 'favorites' | 'recent';
export type PatternCatalogueRuleFilter = 'any' | 'current';
export type PatternCatalogueStateFilter = 'any' | 'binary' | 'multistate';

export type PatternCatalogueState = {
  categoryFilter: PatternCategory | 'all';
  clearPatternFilters: () => void;
  collectionFilter: PatternCatalogueCollectionFilter;
  favoritePatternIds: PatternId[];
  patternRulePolicy: PatternRulePolicy;
  recentPatternIds: PatternId[];
  recordRecentPattern: (patternId: PatternId) => void;
  ruleFilter: PatternCatalogueRuleFilter;
  searchQuery: string;
  selectedTagFilters: PatternTag[];
  setCategoryFilter: (category: PatternCategory | 'all') => void;
  setCollectionFilter: (collection: PatternCatalogueCollectionFilter) => void;
  setPatternRulePolicy: (policy: PatternRulePolicy) => void;
  setRuleFilter: (ruleFilter: PatternCatalogueRuleFilter) => void;
  setSearchQuery: (query: string) => void;
  setStateFilter: (stateFilter: PatternCatalogueStateFilter) => void;
  stateFilter: PatternCatalogueStateFilter;
  toggleTagFilter: (tag: PatternTag) => void;
  togglePatternFavorite: (patternId: PatternId) => void;
};

export const usePatternCatalogueStore = create<PatternCatalogueState>()(
  persist(
    (set) => ({
      categoryFilter: 'all',
      clearPatternFilters: () => {
        set({
          categoryFilter: 'all',
          collectionFilter: 'all',
          ruleFilter: 'any',
          selectedTagFilters: [],
          stateFilter: 'any',
        });
      },
      collectionFilter: 'all',
      favoritePatternIds: [],
      patternRulePolicy: 'documented',
      recentPatternIds: [],
      recordRecentPattern: (patternId) => {
        set((state) => ({
          recentPatternIds: [
            patternId,
            ...state.recentPatternIds.filter((id) => id !== patternId),
          ].slice(0, MAX_RECENT_PATTERNS),
        }));
      },
      ruleFilter: 'any',
      searchQuery: '',
      selectedTagFilters: [],
      setCategoryFilter: (categoryFilter) => {
        set({ categoryFilter });
      },
      setCollectionFilter: (collectionFilter) => {
        set({ collectionFilter });
      },
      setRuleFilter: (ruleFilter) => {
        set({ ruleFilter });
      },
      setSearchQuery: (searchQuery) => {
        set({ searchQuery });
      },
      setStateFilter: (stateFilter) => {
        set({ stateFilter });
      },
      stateFilter: 'any',
      toggleTagFilter: (tag) => {
        set((state) => ({
          selectedTagFilters: state.selectedTagFilters.includes(tag)
            ? state.selectedTagFilters.filter((value) => value !== tag)
            : [...state.selectedTagFilters, tag],
        }));
      },
      togglePatternFavorite: (patternId) => {
        set((state) => ({
          favoritePatternIds: state.favoritePatternIds.includes(patternId)
            ? state.favoritePatternIds.filter((id) => id !== patternId)
            : [...state.favoritePatternIds, patternId],
        }));
      },
      setPatternRulePolicy: (policy) => {
        set({ patternRulePolicy: policy });
      },
    }),
    {
      name: 'ca2-pattern-catalogue-v1',
      storage: createJSONStorage(() => localStorage),
      // Application policy is session-only; persisted data is user library data.
      partialize: (state) => ({
        favoritePatternIds: state.favoritePatternIds,
        recentPatternIds: state.recentPatternIds,
      }),
      merge: (persistedState, currentState) => {
        const persistedCatalogueState = persistedState as
          | Partial<PatternCatalogueState>
          | undefined;

        return {
          ...currentState,
          favoritePatternIds: normalizePatternIds(
            persistedCatalogueState?.favoritePatternIds,
          ),
          recentPatternIds: normalizeRecentPatternIds(
            persistedCatalogueState?.recentPatternIds,
          ),
        };
      },
    },
  ),
);

function normalizePatternIds(value: unknown): PatternId[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return [...new Set(value.filter(isPatternId))];
}

function normalizeRecentPatternIds(value: unknown): PatternId[] {
  return normalizePatternIds(value).slice(0, MAX_RECENT_PATTERNS);
}
