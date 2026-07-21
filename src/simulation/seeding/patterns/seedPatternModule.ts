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
};
