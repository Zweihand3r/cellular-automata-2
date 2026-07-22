export type Lineage = {
  id: number;
  label: string;
  color: string;
};

export const MAX_LINEAGES = 8;

export const LINEAGE_COLORS = [
  '#ffffff',
  '#00e5ff',
  '#ff3d71',
  '#9cff3d',
  '#ffb000',
  '#b56cff',
  '#00d084',
  '#ff66d8',
] as const;

export const DEFAULT_LINEAGES: Lineage[] = [
  {
    id: 0,
    label: createLineageLabel(0),
    color: LINEAGE_COLORS[0],
  },
];

export function hasMultipleLineages(lineages: readonly Lineage[]) {
  return lineages.length > 1;
}

export function createLineageLabel(id: number) {
  return `Lineage ${String.fromCharCode(65 + id)}`;
}

export function getLineageColor(id: number) {
  return LINEAGE_COLORS[id % LINEAGE_COLORS.length];
}
