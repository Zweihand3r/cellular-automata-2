import type {
  SeedParameterValues,
  SeedPatternId,
} from '../seeding/seedTypes';

export type BrushPrimitiveShape = 'square' | 'diamond' | 'circle';
export type BrushShape = BrushPrimitiveShape | 'custom' | 'pattern';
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
