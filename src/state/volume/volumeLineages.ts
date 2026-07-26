import {
  createLineageLabel,
  DEFAULT_LINEAGE_IDENTITIES,
  findDefaultLineageIdentity,
  getLineageIdentityColor,
  MAX_LINEAGES,
  type Lineage,
} from '../../constants/lineages';
import { normalizeHexColor } from '../../utilities/colorUtils';

export function addVolumeLineage(lineages: readonly Lineage[]) {
  const usedIds = new Set(lineages.map((lineage) => lineage.id));
  const nextId = Array.from({ length: MAX_LINEAGES }, (_, id) => id)
    .find((id) => !usedIds.has(id));

  if (nextId === undefined) {
    return null;
  }

  const activeLineages = lineages.length > 1
    ? lineages
    : lineages.map((lineage) => (
        lineage.id === 0
          ? { ...lineage, color: getLineageIdentityColor(0) }
          : lineage
      ));
  const nextLineage: Lineage = {
    color: getAvailableLineageIdentityColor(nextId, activeLineages),
    id: nextId,
    label: createLineageLabel(nextId),
  };

  return {
    addedLineageId: nextId,
    lineages: [...activeLineages, nextLineage],
  };
}

export function removeVolumeLineage(
  lineages: readonly Lineage[],
  lineageId: number,
) {
  if (lineageId === 0) {
    return null;
  }

  const lineageIndex = lineages.findIndex(
    (lineage) => lineage.id === lineageId,
  );

  if (lineageIndex < 0) {
    return null;
  }

  return {
    lineages: lineages.filter((lineage) => lineage.id !== lineageId),
    previousLineageId: lineages[lineageIndex - 1]?.id ?? 0,
  };
}

export function swapVolumeLineageIdentity(
  lineages: readonly Lineage[],
  lineageId: number,
  color: string,
) {
  const identity = findDefaultLineageIdentity(color);
  const lineageIndex = lineages.findIndex(
    (lineage) => lineage.id === lineageId,
  );

  if (!identity || lineageIndex < 0) {
    return null;
  }

  const currentColor = lineages[lineageIndex].color;
  const identityOwnerIndex = lineages.findIndex(
    (lineage) => normalizeHexColor(lineage.color) === identity.color,
  );

  if (identityOwnerIndex === lineageIndex) {
    return null;
  }

  return lineages.map((lineage, index) => {
    if (index === lineageIndex) {
      return { ...lineage, color: identity.color };
    }

    if (index === identityOwnerIndex) {
      return { ...lineage, color: currentColor };
    }

    return lineage;
  });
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
