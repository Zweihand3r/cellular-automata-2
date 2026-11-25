// Region B can show different visual layers than Region A. Shaders read each
// flag through a `cell*` local: a regional variant picks Region B's
// `secondary*` uniform for cells in Region B; other variants use Region A's.
export type RegionLayerFlag =
  | 'ageLayerEnabled'
  | 'liveCellsVisible'
  | 'refractoryLayerEnabled'
  | 'trailsLayerEnabled';

export function createRegionLayerUniforms(flags: readonly RegionLayerFlag[]) {
  return flags
    .map((flag) => `uniform bool ${getSecondaryName(flag)};`)
    .join('\n');
}

export function createRegionLayerSelection(
  flags: readonly RegionLayerFlag[],
  regionExpression: string | null,
) {
  return flags
    .map((flag) => {
      const value = regionExpression === null
        ? flag
        : `${regionExpression} > 0.5 ? ${getSecondaryName(flag)} : ${flag}`;

      return `  bool ${getCellName(flag)} = ${value};`;
    })
    .join('\n');
}

function getSecondaryName(flag: RegionLayerFlag) {
  return `secondary${capitalize(flag)}`;
}

function getCellName(flag: RegionLayerFlag) {
  return `cell${capitalize(flag)}`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
