export type RuleSplitSelectorShaderKind = 'analytic-line';

export function createRuleSplitSelectorUniforms(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  switch (selectorKind) {
    case 'analytic-line':
      return /* glsl */ `uniform vec2 ruleSplitLineNormal;
uniform float ruleSplitLinePosition;`;
  }
}

export function createRuleSplitSelectorFunctions(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  switch (selectorKind) {
    case 'analytic-line':
      return /* glsl */ `
float ruleSplitRegionForUv(vec2 uv) {
  vec2 cell = min(floor(uv * gridSize), gridSize - 1.0);
  vec2 centeredCell = (cell + 0.5) / gridSize - 0.5;
  vec2 lineNormal = normalize(ruleSplitLineNormal);
  float lineExtent = 0.5 * (abs(lineNormal.x) + abs(lineNormal.y));
  float lineThreshold =
    clamp(ruleSplitLinePosition, -1.0, 1.0) * lineExtent;

  return step(lineThreshold, dot(centeredCell, lineNormal));
}
`;
  }
}
