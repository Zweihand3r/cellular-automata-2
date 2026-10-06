import type { RuleSplitSelector } from '../rules/ruleSplit';

export type RuleSplitSelectorShaderKind =
  | 'analytic-line'
  | 'analytic-band'
  | 'analytic-ellipse'
  | 'analytic-rectangle'
  | 'analytic-diamond';

export function getRuleSplitSelectorShaderKind(
  selector: RuleSplitSelector,
): RuleSplitSelectorShaderKind {
  return `analytic-${selector.shape}`;
}

export function createRuleSplitSelectorUniforms(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  const shapeUniforms = selectorKind === 'analytic-line'
    ? `uniform vec2 ruleSplitLineNormal;
uniform float ruleSplitLinePosition;`
    : selectorKind === 'analytic-band'
      ? `uniform vec2 ruleSplitLineNormal;
uniform float ruleSplitLinePosition;
uniform float ruleSplitBandWidth;`
      : `uniform vec2 ruleSplitCenter;
uniform vec2 ruleSplitSize;`;

  return `${shapeUniforms}
uniform float ruleSplitInverted;`;
}

export function createRuleSplitSelectorFunctions(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  return /* glsl */ `
${createRuleSplitSignedDistanceFunction(selectorKind)}

float ruleSplitSignedDistanceForUv(vec2 uv) {
  vec2 cell = min(floor(uv * gridSize), gridSize - 1.0);
  vec2 cellPosition = (cell + 0.5) / gridSize;

  return ruleSplitSignedDistanceForPosition(cellPosition);
}

float ruleSplitRegionForUv(vec2 uv) {
  return step(0.0, ruleSplitSignedDistanceForUv(uv));
}
`;
}

export function createRuleSplitContinuousSelectorFunctions(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  return /* glsl */ `
${createRuleSplitSignedDistanceFunction(selectorKind)}

float ruleSplitContinuousSignedDistanceForUv(vec2 uv) {
  return ruleSplitSignedDistanceForPosition(uv);
}
`;
}

function createRuleSplitSignedDistanceFunction(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  const distanceExpression = selectorKind === 'analytic-line'
    ? createLineDistanceExpression()
    : selectorKind === 'analytic-band'
      ? createBandDistanceExpression()
      : selectorKind === 'analytic-ellipse'
        ? createEllipseDistanceExpression()
        : selectorKind === 'analytic-rectangle'
          ? createRectangleDistanceExpression()
          : createDiamondDistanceExpression();

  return /* glsl */ `
float ruleSplitSignedDistanceForPosition(vec2 position) {
${distanceExpression}
  return mix(signedDistance, -signedDistance, step(0.5, ruleSplitInverted));
}
`;
}

function createLineDistanceExpression() {
  return /* glsl */ `  vec2 centeredPosition = position - 0.5;
  vec2 lineNormal = normalize(ruleSplitLineNormal);
  float lineExtent = 0.5 * (abs(lineNormal.x) + abs(lineNormal.y));
  float lineThreshold =
    clamp(ruleSplitLinePosition, -1.0, 1.0) * lineExtent;
  float signedDistance =
    dot(centeredPosition, lineNormal) - lineThreshold;`;
}

function createBandDistanceExpression() {
  return /* glsl */ `  vec2 centeredPosition = position - 0.5;
  vec2 lineNormal = normalize(ruleSplitLineNormal);
  float lineExtent = 0.5 * (abs(lineNormal.x) + abs(lineNormal.y));
  float lineThreshold =
    clamp(ruleSplitLinePosition, -1.0, 1.0) * lineExtent;
  float halfWidth = max(ruleSplitBandWidth, 0.000001) * lineExtent;
  float signedDistance = halfWidth - abs(
    dot(centeredPosition, lineNormal) - lineThreshold
  );`;
}

function createEllipseDistanceExpression() {
  return /* glsl */ `  vec2 halfSize = max(ruleSplitSize * 0.5, vec2(0.000001));
  vec2 normalizedPosition = (position - ruleSplitCenter) / halfSize;
  float signedDistance = 1.0 - length(normalizedPosition);`;
}

function createRectangleDistanceExpression() {
  return /* glsl */ `  vec2 halfSize = max(ruleSplitSize * 0.5, vec2(0.000001));
  vec2 edgeDistance = abs(position - ruleSplitCenter) - halfSize;
  float outsideDistance = length(max(edgeDistance, vec2(0.0)));
  float insideDistance = min(max(edgeDistance.x, edgeDistance.y), 0.0);
  float signedDistance = -(outsideDistance + insideDistance);`;
}

function createDiamondDistanceExpression() {
  return /* glsl */ `  vec2 halfSize = max(ruleSplitSize * 0.5, vec2(0.000001));
  vec2 normalizedPosition = abs(position - ruleSplitCenter) / halfSize;
  float signedDistance = 1.0 - normalizedPosition.x - normalizedPosition.y;`;
}
