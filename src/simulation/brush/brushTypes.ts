import type {
  SeedParameterValues,
  SeedPatternId,
} from '../seeding/seedTypes';
import type { FixedPatternSelection } from '../patterns/fixedPattern';

export type BrushPrimitiveShape = 'square' | 'diamond' | 'circle';
export type BrushShape = BrushPrimitiveShape | 'custom';

export type CustomBrushSettings = {
  patternId: SeedPatternId;
  parameters: SeedParameterValues;
  seedValue: string;
};

export type BrushMaskData = {
  /** Engine R-channel bytes: 0 empty, 1-254 refractory, 255 alive. */
  width: number;
  height: number;
  data: Uint8Array;
  key: string;
};

export type FixedPatternBrushSettings = FixedPatternSelection;
