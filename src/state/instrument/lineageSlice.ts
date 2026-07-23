import {
  createLineageLabel,
  DEFAULT_LINEAGES,
  getLineageColor,
  hasMultipleLineages,
  MAX_LINEAGES,
  type Lineage,
} from '../../constants/lineages';
import { clamp } from '../../utilities/numberUtils';
import type {
  InstrumentSliceCreator,
  LineageSlice,
} from './instrumentTypes';
import { selectHasMultipleLineages } from './selectors';

export const createLineageSlice: InstrumentSliceCreator<LineageSlice> = (
  set,
) => ({
  lineageCleanupToken: 0,
  lineageCleanupLineageId: null,
  lineages: DEFAULT_LINEAGES.map((lineage) => ({ ...lineage })),
  selectedLineageId: 0,
  lineageColorEnabled: false,
  deathLineagesEnabled: false,
  lineageMixAmount: 0.7,
  createLineage: () => {
    set((state) => {
      const usedIds = new Set(state.lineages.map((lineage) => lineage.id));
      const nextId = Array.from({ length: MAX_LINEAGES }, (_, id) => id)
        .find((id) => !usedIds.has(id));

      if (nextId === undefined) {
        return state;
      }

      const nextLineage: Lineage = {
        id: nextId,
        label: createLineageLabel(nextId),
        color: getLineageColor(nextId),
      };

      return {
        lineages: [...state.lineages, nextLineage],
        lineageColorEnabled: true,
        selectedLineageId: nextId,
      };
    });
  },
  deleteLineage: (lineageId) => {
    if (lineageId === 0) {
      return;
    }

    set((state) => {
      const lineage = state.lineages.find((candidate) => candidate.id === lineageId);

      if (!lineage) {
        return state;
      }

      const nextLineages = state.lineages.filter(
        (candidate) => candidate.id !== lineageId,
      );

      return {
        lineages: nextLineages,
        lineageColorEnabled: hasMultipleLineages(nextLineages)
          ? state.lineageColorEnabled
          : false,
        deathLineagesEnabled: hasMultipleLineages(nextLineages)
          ? state.deathLineagesEnabled
          : false,
        lineageCleanupLineageId: lineageId,
        lineageCleanupToken: state.lineageCleanupToken + 1,
        selectedLineageId: state.selectedLineageId === lineageId
          ? 0
          : state.selectedLineageId,
      };
    });
  },
  selectLineage: (lineageId) => {
    set((state) => {
      const lineage = state.lineages.find((candidate) => candidate.id === lineageId);

      if (!lineage) {
        return state;
      }

      return { selectedLineageId: lineageId };
    });
  },
  setLineageColorEnabled: (lineageColorEnabled) => {
    set((state) => ({
      lineageColorEnabled:
        selectHasMultipleLineages(state) && lineageColorEnabled,
    }));
  },
  setDeathLineagesEnabled: (deathLineagesEnabled) => {
    set((state) => ({
      deathLineagesEnabled:
        selectHasMultipleLineages(state) && deathLineagesEnabled,
    }));
  },
  setLineageMixAmount: (lineageMixAmount) => {
    set({ lineageMixAmount: clamp(lineageMixAmount, 0, 1) });
  },
  toggleLineageColor: () => {
    set((state) => ({
      lineageColorEnabled:
        selectHasMultipleLineages(state) && !state.lineageColorEnabled,
    }));
  },
  toggleDeathLineages: () => {
    set((state) => ({
      deathLineagesEnabled:
        selectHasMultipleLineages(state) && !state.deathLineagesEnabled,
    }));
  },
});
