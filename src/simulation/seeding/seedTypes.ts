import type { GridMetrics } from '../engine/engineTypes';

export type SeedPatternId =
  | 'random'
  | 'clustered-noise'
  | 'lines'
  | 'mesh'
  | 'checkered'
  | 'rectangle-frame'
  | 'cross';

export type SeedParameterValue = number | string;
export type SeedParameterValues = Record<string, SeedParameterValue>;

export type SeedSettings = {
  patternId: SeedPatternId;
  seedValue: string;
  parameters: SeedParameterValues;
};

export type SeedBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type SeedNumberParameter = {
  type: 'number';
  id: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
};

export type SeedSelectParameter = {
  type: 'select';
  id: string;
  label: string;
  defaultValue: string;
  options: SeedSelectOption[];
};

export type SeedSelectOption = {
  value: string;
  label: string;
};

export type SeedParameter = SeedNumberParameter | SeedSelectParameter;

export type SeedPatternDefinition = {
  id: SeedPatternId;
  name: string;
  family: SeedPatternFamily;
  description: string;
  stochastic: boolean;
  getParameters: (gridMetrics: GridMetrics) => SeedParameter[];
};

export type SeedPatternFamily = 'Random' | 'Lines' | 'Lattice' | 'Geometry';

export type SeedPreset = {
  id: string;
  name: string;
  family: SeedPatternFamily;
  patternId: SeedPatternId;
  parameters: SeedParameterValues;
  seedValue?: string;
};

export type SeedCellContext = {
  x: number;
  y: number;
  localX: number;
  localY: number;
  centeredX: number;
  centeredY: number;
  gridCenteredX: number;
  gridCenteredY: number;
  boundsWidth: number;
  boundsHeight: number;
  gridWidth: number;
  gridHeight: number;
  parameters: SeedParameterValues;
  seedValue: string;
  seededRandom: () => number;
};
