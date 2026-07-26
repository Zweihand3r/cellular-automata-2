import {
  createLineageLabel,
  DEFAULT_LINEAGE_IDENTITIES,
  DEFAULT_LINEAGES,
  findDefaultLineageIdentity,
  getLineageIdentityColor,
  hasMultipleLineages,
  INACTIVE_LINEAGE_COLOR,
  MAX_LINEAGES,
  type Lineage,
} from '../../constants/lineages';
import { normalizeHexColor } from '../../utilities/colorUtils';
import { clamp } from '../../utilities/numberUtils';
import type {
  InstrumentSliceCreator,
  LineageSlice,
} from './instrumentTypes';
import { selectHasMultipleLineages } from './selectors';

export const createLineageSlice: InstrumentSliceCreator<LineageSlice> = (
  set,
) => ({
  lineageEncoding: 'indexed',
  lineageMutation: null,
  lineageMutationToken: 0,
  lineages: DEFAULT_LINEAGES.map((lineage) => ({ ...lineage })),
  selectedLineageId: 0,
  lineageColorEnabled: false,
  deathLineagesEnabled: false,
  lineageMixAmount: 0.7,
  createLineage: () => {
    set((state) => createLineagePatch(state.lineages) ?? state);
  },
  deleteLineage: (lineageId) => {
    if (lineageId === 0) {
      return;
    }

    set((state) => {
      const lineageIndex = state.lineages.findIndex(
        (candidate) => candidate.id === lineageId,
      );

      if (lineageIndex < 0) {
        return state;
      }

      const previousLineageId = state.lineages[lineageIndex - 1]?.id ?? 0;
      const nextLineages = state.lineages.filter(
        (candidate) => candidate.id !== lineageId,
      );
      const lineageFeaturesRemain = hasMultipleLineages(nextLineages);
      const normalizedLineages = lineageFeaturesRemain
        ? nextLineages
        : nextLineages.map((candidate) => (
            candidate.id === 0
              ? { ...candidate, color: INACTIVE_LINEAGE_COLOR }
              : candidate
          ));
      const selectedLineageId =
        state.selectedLineageId === lineageId
          ? previousLineageId
          : state.selectedLineageId;

      return {
        lineages: normalizedLineages,
        lineageColorEnabled:
          lineageFeaturesRemain && state.lineageColorEnabled,
        deathLineagesEnabled:
          lineageFeaturesRemain && state.deathLineagesEnabled,
        lineageMutation: {
          type: 'remove-indexed' as const,
          lineageId,
        },
        lineageMutationToken: state.lineageMutationToken + 1,
        selectedLineageId,
      };
    });
  },
  useEditableLineages: () => {
    set((state) => {
      if (state.lineageEncoding !== 'hue-saturation') {
        return state;
      }

      const enableLineagesPatch = hasMultipleLineages(state.lineages)
        ? {}
        : createLineagePatch(state.lineages) ?? {};

      return {
        ...enableLineagesPatch,
        imageSeedInterpretation: 'brightness-age',
        lineageEncoding: 'indexed',
        lineageMutation: { type: 'reset-to-indexed' as const },
        lineageMutationToken: state.lineageMutationToken + 1,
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
  setLineageIdentityColor: (lineageId, color) => {
    set((state) => {
      if (!selectHasMultipleLineages(state)) {
        return state;
      }

      const identity = findDefaultLineageIdentity(color);
      const lineageIndex = state.lineages.findIndex(
        (lineage) => lineage.id === lineageId,
      );

      if (!identity || lineageIndex < 0) {
        return state;
      }

      const currentColor = state.lineages[lineageIndex].color;
      const identityOwnerIndex = state.lineages.findIndex(
        (lineage) => normalizeHexColor(lineage.color) === identity.color,
      );

      if (identityOwnerIndex === lineageIndex) {
        return state;
      }

      const lineages = state.lineages.map((lineage, index) => {
        if (index === lineageIndex) {
          return { ...lineage, color: identity.color };
        }

        if (index === identityOwnerIndex) {
          return { ...lineage, color: currentColor };
        }

        return lineage;
      });

      return { lineages };
    });
  },
  setLineageColors: (colorsByLineageId) => {
    set((state) => {
      if (!selectHasMultipleLineages(state)) {
        return state;
      }

      let colorsChanged = false;
      const lineages = state.lineages.map((lineage) => {
        const color = normalizeHexColor(
          colorsByLineageId[lineage.id] ?? '',
        );

        if (!color || color === lineage.color) {
          return lineage;
        }

        colorsChanged = true;
        return { ...lineage, color };
      });

      return colorsChanged ? { lineages } : state;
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

function createLineagePatch(lineages: readonly Lineage[]) {
  const usedIds = new Set(lineages.map((lineage) => lineage.id));
  const nextId = Array.from({ length: MAX_LINEAGES }, (_, id) => id)
    .find((id) => !usedIds.has(id));

  if (nextId === undefined) {
    return null;
  }

  const nextLineage: Lineage = {
    id: nextId,
    label: createLineageLabel(nextId),
    color: getAvailableLineageIdentityColor(nextId, lineages),
  };
  const nextLineages = hasMultipleLineages(lineages)
    ? lineages
    : lineages.map((lineage) => (
        lineage.id === 0
          ? { ...lineage, color: getLineageIdentityColor(lineage.id) }
          : lineage
      ));

  return {
    lineages: [...nextLineages, nextLineage],
    lineageColorEnabled: true,
    selectedLineageId: nextId,
  };
}

function getAvailableLineageIdentityColor(
  preferredIdentityId: number,
  lineages: readonly Lineage[],
) {
  const usedColors = new Set(
    lineages
      .map((lineage) => normalizeHexColor(lineage.color))
      .filter((color): color is string => Boolean(color)),
  );
  const preferredColor = getLineageIdentityColor(preferredIdentityId);

  if (!usedColors.has(preferredColor)) {
    return preferredColor;
  }

  return DEFAULT_LINEAGE_IDENTITIES.find(
    (identity) => !usedColors.has(identity.color),
  )?.color ?? preferredColor;
}
