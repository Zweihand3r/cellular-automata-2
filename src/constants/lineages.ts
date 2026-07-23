export type Lineage = {
  id: number;
  label: string;
  color: string;
};

export type LineageIdentity = {
  name: string;
  color: string;
};

export const DEFAULT_LINEAGE_IDENTITIES = [
  { name: 'Red', color: '#ff4d5e' },
  { name: 'Orange', color: '#ff9f43' },
  { name: 'Yellow', color: '#f6d743' },
  { name: 'Green', color: '#38d27a' },
  { name: 'Cyan', color: '#22c7dc' },
  { name: 'Blue', color: '#4d7cff' },
  { name: 'Violet', color: '#955cf6' },
  { name: 'Magenta', color: '#ed4fb5' },
] as const satisfies readonly LineageIdentity[];

export const MAX_LINEAGES = DEFAULT_LINEAGE_IDENTITIES.length;
export const INACTIVE_LINEAGE_COLOR = '#ffffff';

export const DEFAULT_LINEAGES: Lineage[] = [
  {
    id: 0,
    label: createLineageLabel(0),
    color: INACTIVE_LINEAGE_COLOR,
  },
];

export function hasMultipleLineages(lineages: readonly Lineage[]) {
  return lineages.length > 1;
}

export function createLineageLabel(id: number) {
  return `Lineage ${id + 1}`;
}

export function getLineageIdentityColor(id: number) {
  return DEFAULT_LINEAGE_IDENTITIES[id].color;
}

export function findDefaultLineageIdentity(color: string) {
  const normalizedColor = color.trim().toLowerCase();

  return DEFAULT_LINEAGE_IDENTITIES.find(
    (identity) => identity.color === normalizedColor,
  );
}
