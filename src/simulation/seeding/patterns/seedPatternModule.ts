import type {
  SeedCellContext,
  SeedParameter,
  SeedParameterValues,
  SeedPatternDefinition,
} from '../seedTypes';

export type SeedPatternModule = {
  definition: SeedPatternDefinition;
  evaluateCell: (context: SeedCellContext) => boolean;
  evaluateLineageSlot: (context: SeedCellContext, lineageCount: number) => number;
  getVisibleParameters?: (
    parameters: SeedParameterValues,
    controls: SeedParameter[],
  ) => SeedParameter[];
  // A deterministic pattern that draws from the seed value for some
  // parameters (Shape and Spokes once warped).
  isStochastic?: (parameters: SeedParameterValues) => boolean;
};
