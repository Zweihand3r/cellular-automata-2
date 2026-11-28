import type {
  RuleSplitLayout,
  RuleSplitSelector,
} from '../rules/ruleSplit';

export type RuleSplitSelectorShaderKind = `analytic-${RuleSplitLayout}`;

export function getRuleSplitSelectorShaderKind(
  selector: RuleSplitSelector,
): RuleSplitSelectorShaderKind {
  return `analytic-${selector.layout}`;
}

export function createRuleSplitSelectorUniforms(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  let layoutUniforms: string;

  switch (selectorKind) {
    case 'analytic-line':
      layoutUniforms = `uniform vec2 ruleSplitLineNormal;
uniform float ruleSplitLinePosition;`;
      break;
    case 'analytic-band':
      layoutUniforms = `uniform vec2 ruleSplitLineNormal;
uniform float ruleSplitLinePosition;
uniform float ruleSplitBandWidth;`;
      break;
    case 'analytic-wave':
      layoutUniforms = `uniform vec2 ruleSplitLineNormal;
uniform float ruleSplitLinePosition;
uniform float ruleSplitWaveAmplitude;
uniform float ruleSplitWaveLength;
uniform float ruleSplitWaveUnevenness;
uniform float ruleSplitPhase;
uniform float ruleSplitAspectEqual;`;
      break;
    case 'analytic-ellipse':
    case 'analytic-rectangle':
    case 'analytic-diamond':
      layoutUniforms = `uniform vec2 ruleSplitCenter;
uniform vec2 ruleSplitSize;`;
      break;
    case 'analytic-rings':
      layoutUniforms = `uniform vec2 ruleSplitCenter;
uniform float ruleSplitRingShape;
uniform float ruleSplitPatternSpacing;
uniform float ruleSplitPatternThickness;
uniform float ruleSplitPhase;
uniform float ruleSplitAspectEqual;`;
      break;
    case 'analytic-bands':
      layoutUniforms = `uniform vec2 ruleSplitCenter;
uniform vec2 ruleSplitLineNormal;
uniform float ruleSplitPatternSpacing;
uniform float ruleSplitPatternThickness;
uniform float ruleSplitPhase;
uniform float ruleSplitAspectEqual;`;
      break;
    case 'analytic-spokes':
      layoutUniforms = `uniform vec2 ruleSplitCenter;
uniform float ruleSplitPatternCount;
uniform float ruleSplitPatternThickness;
uniform float ruleSplitRotation;
uniform float ruleSplitSpiralTwist;
uniform float ruleSplitAspectEqual;`;
      break;
    case 'analytic-clustered-noise':
      layoutUniforms = `uniform float ruleSplitOrganicDensity;
uniform float ruleSplitOrganicDetail;
uniform float ruleSplitOrganicScale;
uniform float ruleSplitOrganicSeed;
uniform float ruleSplitAspectEqual;`;
      break;
    case 'analytic-marble':
      layoutUniforms = `uniform float ruleSplitOrganicDensity;
uniform float ruleSplitOrganicDetail;
uniform float ruleSplitOrganicScale;
uniform float ruleSplitOrganicSeed;
uniform float ruleSplitMarbleWarp;
uniform float ruleSplitAspectEqual;`;
      break;
    case 'analytic-cracks':
      layoutUniforms = `uniform float ruleSplitOrganicScale;
uniform float ruleSplitOrganicSeed;
uniform float ruleSplitCrackThickness;
uniform float ruleSplitCrackIrregularity;
uniform float ruleSplitAspectEqual;`;
      break;
    default:
      return unreachableSelectorKind(selectorKind);
  }

  return `${layoutUniforms}
uniform float ruleSplitInverted;`;
}

export function createRuleSplitSelectorFunctions(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  return /* glsl */ `
${createRuleSplitSignedDistanceFunction(selectorKind, true)}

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
${createRuleSplitSignedDistanceFunction(selectorKind, false)}

float ruleSplitContinuousSignedDistanceForUv(vec2 uv) {
  return ruleSplitSignedDistanceForPosition(uv);
}
`;
}

// `cellExact`: positions are cell centres (the simulation and everything
// that reads regions per cell), not the outline overlay's continuous ones.
function createRuleSplitSignedDistanceFunction(
  selectorKind: RuleSplitSelectorShaderKind,
  cellExact: boolean,
) {
  let helperFunctions = '';
  let distanceExpression: string;

  switch (selectorKind) {
    case 'analytic-line':
      distanceExpression = createLineDistanceExpression();
      break;
    case 'analytic-band':
      distanceExpression = createBandDistanceExpression();
      break;
    case 'analytic-wave':
      helperFunctions = createPatternAspectFunctions();
      distanceExpression = createWaveDistanceExpression();
      break;
    case 'analytic-ellipse':
      distanceExpression = createEllipseDistanceExpression();
      break;
    case 'analytic-rectangle':
      distanceExpression = createRectangleDistanceExpression();
      break;
    case 'analytic-diamond':
      distanceExpression = createDiamondDistanceExpression();
      break;
    case 'analytic-rings':
      distanceExpression = createRingsDistanceExpression(cellExact);
      break;
    case 'analytic-bands':
      distanceExpression = createBandsDistanceExpression(cellExact);
      break;
    case 'analytic-spokes':
      helperFunctions = `${createPatternAspectFunctions()}
${createPeriodicBandDistanceFunction()}`;
      distanceExpression = createSpokesDistanceExpression();
      break;
    case 'analytic-clustered-noise':
      helperFunctions = `${createPatternAspectFunctions()}
${createOrganicValueNoiseFunctions()}`;
      distanceExpression = createClusteredNoiseDistanceExpression();
      break;
    case 'analytic-marble':
      helperFunctions = `${createPatternAspectFunctions()}
${createOrganicValueNoiseFunctions()}`;
      distanceExpression = createMarbleDistanceExpression();
      break;
    case 'analytic-cracks':
      helperFunctions = `${createPatternAspectFunctions()}
${createOrganicHashFunction()}`;
      distanceExpression = createCracksDistanceExpression();
      break;
    default:
      return unreachableSelectorKind(selectorKind);
  }

  // Region B is where the signed distance is non-negative. Line and Wave
  // split the grid into two sides; every other layout draws a shape (an
  // area, band, rings, spokes, clusters, veins, or cracks), which is Region A
  // unless inverted.
  const drawsRegionA = selectorKind !== 'analytic-line'
    && selectorKind !== 'analytic-wave';

  return /* glsl */ `
${helperFunctions}
float ruleSplitSignedDistanceForPosition(vec2 position) {
${distanceExpression}
${drawsRegionA ? '  signedDistance = -signedDistance;\n' : ''}  return mix(signedDistance, -signedDistance, step(0.5, ruleSplitInverted));
}
`;
}

function createPatternAspectFunctions() {
  return /* glsl */ `
vec2 ruleSplitPatternAspectScale() {
  vec2 safeGridSize = max(gridSize, vec2(1.0));
  float shorterSide = max(min(safeGridSize.x, safeGridSize.y), 1.0);
  // Equal mode measures both axes in fractions of the shorter grid side.
  vec2 equalScale = safeGridSize / shorterSide;

  return mix(
    vec2(1.0),
    equalScale,
    step(0.5, ruleSplitAspectEqual)
  );
}

vec2 ruleSplitPatternDelta(vec2 position, vec2 anchor) {
  return (position - anchor) * ruleSplitPatternAspectScale();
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

function createWaveDistanceExpression() {
  return /* glsl */ `  vec2 aspectScale = ruleSplitPatternAspectScale();
  vec2 centeredPosition = (position - 0.5) * aspectScale;
  vec2 lineNormal = normalize(ruleSplitLineNormal);
  vec2 lineTangent = vec2(-lineNormal.y, lineNormal.x);
  float lineExtent = 0.5 * dot(abs(lineNormal), aspectScale);
  float lineThreshold =
    clamp(ruleSplitLinePosition, -1.0, 1.0) * lineExtent;
  float amplitudeExtent = mix(
    lineExtent,
    0.5,
    step(0.5, ruleSplitAspectEqual)
  );
  float waveCycle =
    dot(centeredPosition, lineTangent) / max(ruleSplitWaveLength, 0.000001)
    + ruleSplitPhase;
  // Unevenness mixes in harmonics at 0.58 and 0.31 of the wavelength with
  // their own phases, then rescales so the amplitude keeps its reach.
  float waveHarmonics =
    sin(6.28318530718 * (waveCycle / 0.58 + 0.41)) * 0.45
    + sin(6.28318530718 * (waveCycle / 0.31 + 0.77)) * 0.2;
  float waveShape = (
    sin(6.28318530718 * waveCycle)
    + ruleSplitWaveUnevenness * waveHarmonics
  ) / (1.0 + ruleSplitWaveUnevenness * 0.65);
  float waveOffset = ruleSplitWaveAmplitude * amplitudeExtent * waveShape;
  float signedDistance =
    dot(centeredPosition, lineNormal) - lineThreshold - waveOffset;`;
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

// Rings and Bands measure from their centre in cells. On cell centres the
// offsets are exact whole or half cells, so mirrored cells (and, at Equal
// aspect, cells mirrored across a diagonal) measure exactly alike, and a
// picture growing symmetrically from the centre stays symmetric across the
// repeats. The result equals the pattern delta (fractions of each side, or
// of the shorter side at Equal) without its rounding.
function createCenteredCellDeltaExpression(cellExact: boolean) {
  return /* glsl */ `  vec2 patternGridSize = max(gridSize, vec2(1.0));
  vec2 patternCellOffset = ${cellExact
    ? 'floor(position * patternGridSize) + 0.5'
    : 'position * patternGridSize'}
    - ruleSplitCenter * patternGridSize;
  float patternShorterSide =
    max(min(patternGridSize.x, patternGridSize.y), 1.0);
  vec2 patternDelta = patternCellOffset / mix(
    patternGridSize,
    vec2(patternShorterSide),
    step(0.5, ruleSplitAspectEqual)
  );`;
}

// Region A where the distance from the centre falls in the first
// `thickness` of each period, shifted by the phase.
function createRepeatingDistanceExpression(distance: string) {
  return /* glsl */ `  float cycleDistance = abs(fract(
    ${distance} / max(ruleSplitPatternSpacing, 0.000001)
    + ruleSplitPhase
    + 0.5
  ) - 0.5);
  float signedDistance =
    ruleSplitPatternThickness * 0.5 - cycleDistance;`;
}

function createRingsDistanceExpression(cellExact: boolean) {
  return /* glsl */ `${createCenteredCellDeltaExpression(cellExact)}
  vec2 ringDelta = abs(patternDelta);
  // Shape: 0 circle, 1 square, 2 diamond (RULE_SPLIT_RING_SHAPES order).
  float radialDistance = ruleSplitRingShape < 0.5
    ? length(ringDelta)
    : ruleSplitRingShape < 1.5
      ? max(ringDelta.x, ringDelta.y)
      : ringDelta.x + ringDelta.y;
${createRepeatingDistanceExpression('radialDistance')}`;
}

// Distance from the centre line, mirrored on both sides of it, so the centre
// band straddles the centre like Rings' centre disc.
function createBandsDistanceExpression(cellExact: boolean) {
  return /* glsl */ `${createCenteredCellDeltaExpression(cellExact)}
  float bandDistance = abs(dot(patternDelta, ruleSplitLineNormal));
${createRepeatingDistanceExpression('bandDistance')}`;
}

function createPeriodicBandDistanceFunction() {
  return /* glsl */ `
float ruleSplitPeriodicBandDistance(float phase) {
  return ruleSplitPatternThickness * 0.5
    - abs(fract(phase + 0.5) - 0.5);
}
`;
}

function createSpokesDistanceExpression() {
  return /* glsl */ `  vec2 centeredPosition = ruleSplitPatternDelta(
    position,
    ruleSplitCenter
  );
  float radialDistance = length(centeredPosition);
  // The center has no angle; avoid GLSL's undefined atan(0, 0).
  float anglePhase = radialDistance > 0.0
    ? atan(centeredPosition.y, centeredPosition.x) / 6.28318530718
    : 0.0;
  float signedDistance = ruleSplitPeriodicBandDistance(
    anglePhase * ruleSplitPatternCount
    - radialDistance * ruleSplitSpiralTwist
    - ruleSplitRotation * ruleSplitPatternCount
  );`;
}

function createOrganicHashFunction() {
  return /* glsl */ `
vec3 ruleSplitOrganicHash3(vec2 point) {
  vec3 hashPosition = fract(
    vec3(point.xyx) * vec3(0.1031, 0.1030, 0.0973)
    + ruleSplitOrganicSeed * vec3(0.1099, 0.1137, 0.1379)
  );
  hashPosition += dot(
    hashPosition,
    hashPosition.yzx + 33.33
  );

  return fract(
    (hashPosition.xxy + hashPosition.yzz) * hashPosition.zyx
  );
}
`;
}

function createOrganicValueNoiseFunctions() {
  return /* glsl */ `
${createOrganicHashFunction()}

float ruleSplitOrganicHash(vec2 point) {
  return ruleSplitOrganicHash3(point).x;
}

float ruleSplitValueNoise(vec2 point) {
  vec2 lattice = floor(point);
  vec2 local = fract(point);
  vec2 smoothLocal = local * local * (3.0 - 2.0 * local);
  float bottom = mix(
    ruleSplitOrganicHash(lattice),
    ruleSplitOrganicHash(lattice + vec2(1.0, 0.0)),
    smoothLocal.x
  );
  float top = mix(
    ruleSplitOrganicHash(lattice + vec2(0.0, 1.0)),
    ruleSplitOrganicHash(lattice + vec2(1.0, 1.0)),
    smoothLocal.x
  );

  return mix(bottom, top, smoothLocal.y);
}
`;
}

function createClusteredNoiseDistanceExpression() {
  return /* glsl */ `  vec2 noisePosition = ruleSplitPatternDelta(
    position,
    vec2(0.5)
  ) / max(ruleSplitOrganicScale, 0.000001);
  float broadNoise = ruleSplitValueNoise(noisePosition);
  float detailedNoise = (
    broadNoise * 0.57
    + ruleSplitValueNoise(noisePosition * 2.03 + 19.7) * 0.29
    + ruleSplitValueNoise(noisePosition * 4.09 - 7.4) * 0.14
  );
  float noiseValue = mix(
    broadNoise,
    detailedNoise,
    ruleSplitOrganicDetail
  );
  float signedDistance = noiseValue - (1.0 - ruleSplitOrganicDensity);`;
}

function createMarbleDistanceExpression() {
  return /* glsl */ `  vec2 marblePosition = ruleSplitPatternDelta(
    position,
    vec2(0.5)
  ) / max(ruleSplitOrganicScale, 0.000001);
  vec2 warpPosition = marblePosition * 0.35;
  vec2 warpVector = vec2(
    ruleSplitValueNoise(warpPosition + vec2(17.1, -8.3)),
    ruleSplitValueNoise(warpPosition + vec2(-11.7, 23.9))
  ) - 0.5;
  vec2 warpedPosition = marblePosition
    + warpVector * ruleSplitMarbleWarp * 2.4;
  float broadNoise = ruleSplitValueNoise(
    warpedPosition * 0.45 + vec2(5.7, 13.1)
  );
  float fineNoise = ruleSplitValueNoise(
    warpedPosition * 1.37 + vec2(-19.3, 7.4)
  );
  float layeredNoise = mix(
    broadNoise,
    broadNoise * 0.65 + fineNoise * 0.35,
    ruleSplitOrganicDetail
  );
  float marblePhase = dot(
    warpedPosition,
    normalize(vec2(0.82, 0.57))
  ) + (layeredNoise - 0.5) * ruleSplitMarbleWarp * 2.5;
  float cycleDistance = abs(fract(marblePhase + 0.5) - 0.5);
  float signedDistance =
    ruleSplitOrganicDensity * 0.5 - cycleDistance;`;
}

function createCracksDistanceExpression() {
  return /* glsl */ `  vec2 crackPosition = ruleSplitPatternDelta(
    position,
    vec2(0.5)
  ) / max(ruleSplitOrganicScale, 0.000001);
  vec2 lattice = floor(crackPosition);
  float nearestDistance = 1000000.0;
  float secondDistance = 1000000.0;

  for (int yOffset = -1; yOffset <= 1; yOffset += 1) {
    for (int xOffset = -1; xOffset <= 1; xOffset += 1) {
      vec2 offset = vec2(float(xOffset), float(yOffset));
      vec2 featureCell = lattice + offset;
      vec3 randomValue = ruleSplitOrganicHash3(featureCell);
      vec2 featureOffset = mix(
        vec2(0.5),
        randomValue.xy,
        ruleSplitCrackIrregularity
      );
      vec2 featureDelta = featureCell
        + featureOffset
        - crackPosition;
      float featureDistance = dot(featureDelta, featureDelta);

      if (featureDistance < nearestDistance) {
        secondDistance = nearestDistance;
        nearestDistance = featureDistance;
      } else if (featureDistance < secondDistance) {
        secondDistance = featureDistance;
      }
    }
  }

  // F2 - F1 reaches zero on each Voronoi territory boundary.
  float boundarySeparation = sqrt(secondDistance)
    - sqrt(nearestDistance);
  float signedDistance =
    ruleSplitCrackThickness - boundarySeparation;`;
}

function unreachableSelectorKind(selectorKind: never): never {
  throw new Error(`Unsupported rule split selector kind: ${selectorKind}`);
}
