import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PatternId } from '../constants/patterns/patternDefinitions';
import { isPatternId } from '../simulation/patterns/patternCatalog';

export const MAX_RECENT_PATTERNS = 15;

export type PatternRulePolicy = 'current' | 'documented';

export type PatternCatalogueState = {
  favoritePatternIds: PatternId[];
  patternRulePolicy: PatternRulePolicy;
  recentPatternIds: PatternId[];
  recordRecentPattern: (patternId: PatternId) => void;
  setPatternRulePolicy: (policy: PatternRulePolicy) => void;
  togglePatternFavorite: (patternId: PatternId) => void;
};

export const usePatternCatalogueStore = create<PatternCatalogueState>()(
  persist(
    (set) => ({
      favoritePatternIds: [],
      patternRulePolicy: 'current',
      recentPatternIds: [],
      recordRecentPattern: (patternId) => {
        set((state) => ({
          recentPatternIds: [
            patternId,
            ...state.recentPatternIds.filter((id) => id !== patternId),
          ].slice(0, MAX_RECENT_PATTERNS),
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
