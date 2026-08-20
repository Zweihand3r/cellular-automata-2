import type {
  SeedParameterValues,
  SeedPatternId,
} from '../seeding/seedTypes';
import type { FixedPatternSelection } from '../patterns/fixedPattern';

export type BrushPrimitiveShape = 'square' | 'diamond' | 'circle';
export type BrushShape = BrushPrimitiveShape | 'custom';
export type BrushStampMode = 'alive' | 'decay' | 'refractory';

type BrushStampPhasePayload = {
  phase: number;
};

export type BrushStampPayload =
  | (BrushStampPhasePayload & { mode: 'alive' | 'decay' })
  | (BrushStampPhasePayload & {
      mode: 'refractory';
      refractoryState: number;
    });

export type CustomBrushSettings = {
  patternId: SeedPatternId;
  parameters: SeedParameterValues;
  seedValue: string;
};

export type BrushMaskData = {
  /** Binary coverage: zero is inactive and any nonzero byte is active. */
  width: number;
  height: number;
  data: Uint8Array;
  key: string;
};

export type FixedPatternBrushSettings = FixedPatternSelection;
