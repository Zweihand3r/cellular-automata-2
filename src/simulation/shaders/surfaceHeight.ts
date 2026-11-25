import {
  MAX_CELL_HEIGHT,
  MAX_SURFACE_SMOOTHNESS,
} from '../../constants/surface';
import { cellPhaseShader } from '../cellPhase';
import { cellStateShader } from '../cellState';
import { cellSizingFactorShader } from './cellSizing';
import { surfaceColorSpaceShader } from './surfaceColor';
import { planetSurfaceCellShader } from './surfaceSampling';
import {
  createRuleSplitSelectorFunctions,
  createRuleSplitSelectorUniforms,
  type RuleSplitSelectorShaderKind,
} from './ruleSplitSelector';
import {
  createRegionLayerSelection,
  createRegionLayerUniforms,
  type RegionLayerFlag,
} from './regionLayers';

const SURFACE_LAYER_FLAGS: readonly RegionLayerFlag[] = [
  'liveCellsVisible',
  'refractoryLayerEnabled',
  'trailsLayerEnabled',
];

export function createSurfaceHeightShader(selectorKind: 'none' | RuleSplitSelectorShaderKind) {
  const regional = selectorKind !== 'none';
  return /* glsl */ `
uniform sampler2D stateTexture;
uniform vec2 gridSize;
uniform float stateCount;
uniform bool liveCellsVisible;
uniform bool refractoryLayerEnabled;
uniform bool trailsLayerEnabled;
uniform bool trailAfterRefractory;
uniform bool rawStateOutput;
uniform float livingHeightMode;
uniform vec2 livingHeightRange;
uniform float refractoryHeightMode;
uniform vec2 refractoryHeightRange;
uniform float trailsHeightMode;
uniform vec2 trailsHeightRange;
${regional ? `uniform float secondaryStateCount;
${createRegionLayerUniforms(SURFACE_LAYER_FLAGS)}
${createRuleSplitSelectorUniforms(selectorKind)}` : ''}
${cellStateShader}
${cellPhaseShader}
${cellSizingFactorShader}
${regional ? createRuleSplitSelectorFunctions(selectorKind) : ''}

float surfaceHeightForCell(ivec2 cell) {
  vec2 cellUv = (vec2(cell) + 0.5) / gridSize;
  vec4 state = texelFetch(stateTexture, cell, 0);
  float storedState = unpackCellStateByte(state.r);
  float alive = isAliveCellStateByte(storedState);
  float phaseCode = unpackCellPhaseCode(state.gb);
  if (rawStateOutput) return storedState > 0.0 || phaseCode > 0.0 ? 1.0 : 0.0;
${regional ? '  float ruleSplitRegion = ruleSplitRegionForUv(cellUv);\n' : ''}${createRegionLayerSelection(
    SURFACE_LAYER_FLAGS,
    regional ? 'ruleSplitRegion' : null,
  )}
  float currentStateCount = ${regional
    ? 'mix(stateCount, secondaryStateCount, ruleSplitRegion)'
    : 'stateCount'};
  float maximumRefractoryState = max(floor(currentStateCount + 0.5) - 2.0, 0.0);
  float stateByte = ${regional
    ? 'mix(min(storedState, maximumRefractoryState), storedState, alive)'
    : 'storedState'};
  float refractory = step(0.5, maximumRefractoryState)
    * isRuleDeadCellStateByte(stateByte) * (1.0 - isEmptyCellStateByte(stateByte));
  float phase = unpackCellPhase(phaseCode);
  float refractoryProgress = maximumRefractoryState <= 1.0
    ? 1.0
    : clamp((maximumRefractoryState - stateByte) / (maximumRefractoryState - 1.0), 0.0, 1.0);
  bool trailVisible = isTrailCellPhase(phaseCode) > 0.5
    && (refractory < 0.5 || !trailAfterRefractory) && cellTrailsLayerEnabled;

  if (alive > 0.5) {
    return cellLiveCellsVisible ? cellSizingValueFor(livingHeightMode, livingHeightRange, phase) : 0.0;
  }
  if (refractory > 0.5 && cellRefractoryLayerEnabled) {
    return cellSizingValueFor(refractoryHeightMode, refractoryHeightRange, refractoryProgress);
  }
  return trailVisible ? cellSizingValueFor(trailsHeightMode, trailsHeightRange, phase) : 0.0;
}
`;
}

// Presentation-only 16-bit heights in RG avoid requiring float render targets.
export const surfaceHeightPackingShader = /* glsl */ `
vec4 packSurfaceHeight(float height) {
  float code = floor(clamp(height / ${MAX_CELL_HEIGHT.toFixed(1)}, 0.0, 1.0) * 65535.0 + 0.5);
  return vec4(floor(code / 256.0), mod(code, 256.0), 0.0, 255.0) / 255.0;
}
float unpackSurfaceHeight(vec2 encodedHeight) {
  vec2 bytes = floor(encodedHeight * 255.0 + 0.5);
  return (bytes.x * 256.0 + bytes.y) * (${MAX_CELL_HEIGHT.toFixed(1)} / 65535.0);
}
float unpackSurfaceHeight(vec4 encodedHeight) {
  return unpackSurfaceHeight(encodedHeight.rg);
}
`;

export function createSurfaceHeightFragmentShader(
  selectorKind: 'none' | RuleSplitSelectorShaderKind,
  blendColors = false,
) {
  return /* glsl */ `
layout(location = 0) out vec4 heightOutput;
${blendColors ? 'layout(location = 1) out vec4 colorOutput;\nuniform highp sampler2D colorTexture;' : ''}
${createSurfaceHeightShader(selectorKind)}
${surfaceHeightPackingShader}
void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  heightOutput = packSurfaceHeight(surfaceHeightForCell(cell));
  ${blendColors ? `// BA carries color contribution height, filtered independently from geometry in RG.
  heightOutput.ba = heightOutput.rg;
  colorOutput = vec4(texelFetch(colorTexture, cell, 0).rgb, 1.0);` : ''}
}
`;
}

export function createSurfaceBlurFragmentShader(blendColors = false, planet = false) {
  return /* glsl */ `
layout(location = 0) out vec4 heightOutput;
${blendColors ? `layout(location = 1) out vec4 colorOutput;
uniform highp sampler2D blendColorTexture;
uniform vec3 backgroundColor;
uniform float colorSmoothness;
${surfaceColorSpaceShader}` : ''}
uniform highp sampler2D heightTexture;
uniform vec2 gridSize;
uniform vec2 blurDirection;
uniform float smoothness;
${planet ? planetSurfaceCellShader : ''}
${surfaceHeightPackingShader}
void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  ivec2 maximumCell = ivec2(gridSize) - 1;
  float sigma = max(smoothness, 0.001);
  float radius = ceil(smoothness * 2.0);
  float height = 0.0;
  float weights = 0.0;
  ${blendColors ? `float colorSigma = max(colorSmoothness, 0.001);
  float colorRadius = ceil(colorSmoothness * 2.0);
  float sampleRadius = max(radius, colorRadius);
  float colorHeight = 0.0;
  float colorKernelWeights = 0.0;
  vec3 color = vec3(0.0);` : 'float sampleRadius = radius;'}
  for (int offset = -${MAX_SURFACE_SMOOTHNESS * 2}; offset <= ${MAX_SURFACE_SMOOTHNESS * 2}; offset++) {
    float distance = float(offset);
    if (abs(distance) > sampleRadius) continue;
    ivec2 sampleCell = ${planet
      ? 'planetSurfaceCell(cell + ivec2(blurDirection) * offset)'
      : 'clamp(cell + ivec2(blurDirection) * offset, ivec2(0), maximumCell)'};
    vec4 sampleHeight = texelFetch(heightTexture, sampleCell, 0);
    if (abs(distance) <= radius) {
      float weight = exp(-0.5 * distance * distance / (sigma * sigma));
      height += unpackSurfaceHeight(sampleHeight) * weight;
      weights += weight;
    }
    ${blendColors ? `if (abs(distance) <= colorRadius) {
      float weight = exp(-0.5 * distance * distance / (colorSigma * colorSigma));
      float contribution = unpackSurfaceHeight(sampleHeight.ba) * weight;
      colorHeight += contribution;
      colorKernelWeights += weight;
      if (contribution > 0.0) {
        color += surfaceSrgbToLinear(texelFetch(blendColorTexture, sampleCell, 0).rgb) * contribution;
      }
    }` : ''}
  }
  heightOutput = packSurfaceHeight(height / weights);
  ${blendColors ? `heightOutput.ba = packSurfaceHeight(colorHeight / colorKernelWeights).rg;
  vec3 normalizedColor = colorHeight > 0.0 ? color / colorHeight : surfaceSrgbToLinear(backgroundColor);
  // Store normalized display RGB to retain byte precision even for tiny heights.
  colorOutput = vec4(surfaceLinearToSrgb(normalizedColor), 1.0);` : ''}
}
`;
}

export function createSurfaceHeightSamplingShader(planet = false) {
  const sample = (offset: string) => planet
    ? `planetSurfaceCell(${offset})` : `clamp(${offset}, ivec2(0), maximumCell)`;
  return /* glsl */ `
uniform highp sampler2D heightTexture;
${surfaceHeightPackingShader}
${planet ? planetSurfaceCellShader : ''}
float sampleSurfaceHeight(vec2 uv) {
  vec2 samplePosition = uv * gridSize - 0.5;
  ivec2 cell = ivec2(floor(samplePosition));
  ivec2 maximumCell = ivec2(gridSize) - 1;
  vec2 blend = fract(samplePosition);
  // Decode before interpolation: filtering the packed bytes would corrupt heights.
  float a = unpackSurfaceHeight(texelFetch(heightTexture, ${sample('cell')}, 0));
  float b = unpackSurfaceHeight(texelFetch(heightTexture, ${sample('cell + ivec2(1, 0)')}, 0));
  float c = unpackSurfaceHeight(texelFetch(heightTexture, ${sample('cell + ivec2(0, 1)')}, 0));
  float d = unpackSurfaceHeight(texelFetch(heightTexture, ${sample('cell + ivec2(1, 1)')}, 0));
  return mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
}
`;
}

export const surfaceHeightSamplingShader = createSurfaceHeightSamplingShader();
