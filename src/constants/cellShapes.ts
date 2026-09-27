export const CELL_SHAPES = [
  'square',
  'diamond',
  'circle',
  'cross',
] as const;

export type CellShape = typeof CELL_SHAPES[number];

export const DEFAULT_CELL_SHAPE: CellShape = 'square';

export const CELL_SHAPE_OPTIONS: readonly {
  label: string;
  value: CellShape;
}[] = [
  { label: 'Square', value: 'square' },
  { label: 'Diamond', value: 'diamond' },
  { label: 'Circle', value: 'circle' },
  { label: 'Cross', value: 'cross' },
];
