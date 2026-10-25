import { cellPhaseShader } from '../cellPhase';
import { cellStateShader } from '../cellState';
import { cellSizingFactorShader } from './cellSizing';
import { landscapeShadowVertexUniformsShader } from './landscapeShadow';
import {
  createRuleSplitSelectorFunctions,
  createRuleSplitSelectorUniforms,
  type RuleSplitSelectorShaderKind,
} from './ruleSplitSelector';

export type LandscapeShaderFeatures = {
  shadows?: boolean;
  fog?: boolean;
};

export function createLandscapeVertexShader(
  selectorKind: 'none' | RuleSplitSelectorShaderKind,
  { shadows = false, fog = false }: LandscapeShaderFeatures = {},
) {
  const regional = selectorKind !== 'none';
  return /* glsl */ `
precision highp float;
precision highp int;

in vec3 position;
in vec3 normal;
uniform mat4 modelViewMatrix;
${shadows ? 'uniform mat4 modelMatrix;' : ''}
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
uniform sampler2D stateTexture;
uniform sampler2D colorTexture;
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
${shadows ? landscapeShadowVertexUniformsShader : ''}
${regional ? `uniform float secondaryStateCount;
${createRuleSplitSelectorUniforms(selectorKind)}` : ''}

flat out vec3 vColor;
out vec3 vNormal;
out vec2 vGridUv;
${fog ? 'out float vViewDepth;' : ''}
${shadows ? 'out vec4 vShadowCoord;' : ''}

${cellStateShader}
${cellPhaseShader}
${cellSizingFactorShader}
${regional ? createRuleSplitSelectorFunctions(selectorKind) : ''}

void main() {
  int columns = int(gridSize.x);
  ivec2 cell = ivec2(gl_InstanceID % columns, gl_InstanceID / columns);
  vec2 cellUv = (vec2(cell) + 0.5) / gridSize;
  vec4 state = texelFetch(stateTexture, cell, 0);
  vec4 color = texelFetch(colorTexture, cell, 0);
  float storedState = unpackCellStateByte(state.r);
  float alive = isAliveCellStateByte(storedState);
  float currentStateCount = ${regional
    ? 'mix(stateCount, secondaryStateCount, ruleSplitRegionForUv(cellUv))'
    : 'stateCount'};
  float maximumRefractoryState = max(floor(currentStateCount + 0.5) - 2.0, 0.0);
  float stateByte = ${regional
    ? 'mix(min(storedState, maximumRefractoryState), storedState, alive)'
    : 'storedState'};
  float refractory = step(0.5, maximumRefractoryState)
    * isRuleDeadCellStateByte(stateByte) * (1.0 - isEmptyCellStateByte(stateByte));
  float phaseCode = unpackCellPhaseCode(state.gb);
  float phase = unpackCellPhase(phaseCode);
  float refractoryProgress = maximumRefractoryState <= 1.0
    ? 1.0
    : clamp((maximumRefractoryState - stateByte) / (maximumRefractoryState - 1.0), 0.0, 1.0);
  bool trailVisible = isTrailCellPhase(phaseCode) > 0.5
    && (refractory < 0.5 || !trailAfterRefractory) && trailsLayerEnabled;

  float height = 0.0;
  if (alive > 0.5) {
    if (liveCellsVisible) height = cellSizingValueFor(livingHeightMode, livingHeightRange, phase);
  } else if (refractory > 0.5 && refractoryLayerEnabled) {
    height = cellSizingValueFor(refractoryHeightMode, refractoryHeightRange, refractoryProgress);
  } else if (trailVisible) {
    height = cellSizingValueFor(trailsHeightMode, trailsHeightRange, phase);
  }

  if (rawStateOutput) height = storedState > 0.0 || phaseCode > 0.0 ? 1.0 : 0.0;
  float footprint = color.a;
  // Lift the center by half the height so every column stays anchored to y = 0.
  vec3 worldPosition = vec3(
    float(cell.x) + 0.5 - gridSize.x * 0.5 + position.x * footprint,
    (position.y + 0.5) * height,
    -(float(cell.y) + 0.5 - gridSize.y * 0.5) + position.z * footprint
  );
  vGridUv = vec2(worldPosition.x, -worldPosition.z) / gridSize + 0.5;
  vColor = color.rgb;
  vNormal = normalize(normalMatrix * normal);
  ${shadows ? `vShadowCoord = landscapeShadowMatrix
    * (modelMatrix * vec4(worldPosition + normal * landscapeShadowNormalBias, 1.0));` : ''}
  vec4 viewPosition = modelViewMatrix * vec4(worldPosition, 1.0);
  ${fog ? 'vViewDepth = -viewPosition.z;' : ''}
  gl_Position = height > 0.00001
    ? projectionMatrix * viewPosition
    : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
}
