import type {
  SeedParameterValues,
  SeedPatternId,
} from '../seeding/seedTypes';

export type BrushPrimitiveShape = 'square' | 'diamond' | 'circle';
export type BrushShape = BrushPrimitiveShape | 'custom';

export type CustomBrushSettings = {
  patternId: SeedPatternId;
  parameters: SeedParameterValues;
  seedValue: string;
};

export type BrushMaskData = {
  width: number;
  height: number;
  data: Uint8Array;
  key: string;
};
