import { getRegionOutlineFunctionsShader, getRegionOutlineUniformsShader } from './regionOutline';
import type { RuleSplitSelectorShaderKind } from './ruleSplitSelector';
import { sceneShadowFragmentShader, sceneShadowVertexUniformsShader } from './sceneShadow';
import type { SurfaceShaderFeatures } from './surfaceVertex';
import {
  SURFACE_GROUND_COLOR_BLEND_HEIGHT,
} from '../../constants/surface';
import { surfaceHeightPackingShader } from './surfaceHeight';
import { surfaceBlendedColorSamplingShader } from './surfaceColor';

export function createSceneLightingShader(shadows: boolean) {
  return /* glsl */ `
vec3 lightSceneSurface(vec3 color, vec3 surfaceNormal${shadows ? ', vec4 shadowCoord' : ''}) {
  float diffuse = max(dot(normalize(surfaceNormal), lightDirection), 0.0);
  ${shadows ? 'float visibility = sceneShadowVisibility(shadowCoord, diffuse);' : ''}
  return color * (0.48 + 0.52 * diffuse${shadows ? ' * visibility' : ''});
}
`;
}

const sceneFogShader = /* glsl */ `
uniform bool fogEnabled;
uniform vec3 fogColor;
uniform vec2 fogRange;

vec3 applySceneFog(vec3 color, float viewDepth) {
  if (!fogEnabled || rawStateOutput) return color;
  float fog = smoothstep(fogRange.x, fogRange.y, viewDepth);
  return mix(color, fogColor, fog);
}
`;

export function createSurfaceFragmentShader(
  outlineKind: 'none' | RuleSplitSelectorShaderKind,
  { shadows = false, fog = false, blendedColors = false }: SurfaceShaderFeatures = {},
  smoothSurface = false,
) {
  return /* glsl */ `
precision highp float;
precision highp int;
${smoothSurface ? `in float vSurfaceHeight;
uniform sampler2D colorTexture;
${outlineKind === 'none' ? 'uniform vec2 gridSize;' : ''}` : 'flat in vec3 vColor;'}
in vec3 vNormal;
in vec2 vGridUv;
${fog ? 'in float vViewDepth;' : ''}
${shadows ? 'in vec4 vShadowCoord;' : ''}
uniform vec3 lightDirection;
uniform bool rawStateOutput;
uniform bool sceneClayEnabled;
uniform vec3 sceneClayColor;
out vec4 outputColor;
${outlineKind === 'none' ? '' : getRegionOutlineUniformsShader(outlineKind)}
${outlineKind === 'none' ? '' : getRegionOutlineFunctionsShader(outlineKind)}
${shadows ? sceneShadowFragmentShader : ''}
${createSceneLightingShader(shadows)}
${fog ? sceneFogShader : ''}
${smoothSurface && blendedColors ? surfaceHeightPackingShader + surfaceBlendedColorSamplingShader : ''}

void main() {
  ${smoothSurface ? blendedColors ? 'vec3 vColor;' : `ivec2 cell = clamp(ivec2(floor(vGridUv * gridSize)), ivec2(0), ivec2(gridSize) - 1);
  vec3 vColor = texelFetch(colorTexture, cell, 0).rgb;` : ''}
  ${smoothSurface && blendedColors ? `vec3 linearColor = sampleSurfaceBlendedColor(vGridUv);
  float groundBlend = smoothstep(0.0, ${SURFACE_GROUND_COLOR_BLEND_HEIGHT.toFixed(1)}, vSurfaceHeight);
  vColor = surfaceLinearToSrgb(mix(surfaceSrgbToLinear(backgroundColor), linearColor, groundBlend));` : ''}
  vec3 baseColor = sceneClayEnabled ? sceneClayColor : vColor;
  vec3 color = rawStateOutput ? vColor : lightSceneSurface(baseColor, vNormal${shadows ? ', vShadowCoord' : ''});
  ${outlineKind === 'none' ? '' : `vec4 outline = regionOutlineForUv(vGridUv);
  color = mix(color, outline.rgb, outline.a);`}
  ${smoothSurface ? '// Evaluate shadow and outline derivatives before discarding zero-height fragments.\n  if (vSurfaceHeight <= 0.00001) discard;' : ''}
  outputColor = vec4(${fog ? 'applySceneFog(color, vViewDepth)' : 'color'}, 1.0);
}
`;
}

export function createSceneGroundVertexShader(
  { shadows = false, fog = false }: SurfaceShaderFeatures = {},
) {
  return /* glsl */ `
uniform vec2 gridSize;
${shadows ? sceneShadowVertexUniformsShader : ''}
varying vec2 vGridUv;
varying vec3 vNormal;
${fog ? 'varying float vViewDepth;' : ''}
${shadows ? 'varying vec4 vShadowCoord;' : ''}
varying float vTopFace;
void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vGridUv = vec2(worldPosition.x, -worldPosition.z) / gridSize + 0.5;
  vNormal = normalize(normalMatrix * normal);
  vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
  vTopFace = step(0.5, worldNormal.y);
  ${shadows ? 'vShadowCoord = sceneShadowMatrix * vec4(worldPosition.xyz + worldNormal * sceneShadowNormalBias, 1.0);' : ''}
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  ${fog ? 'vViewDepth = -viewPosition.z;' : ''}
  gl_Position = projectionMatrix * viewPosition;
}
`;
}

export function createSceneGroundFragmentShader(
  outlineKind: 'none' | RuleSplitSelectorShaderKind,
  { shadows = false, fog = false }: SurfaceShaderFeatures = {},
) {
  return /* glsl */ `
varying vec2 vGridUv;
varying vec3 vNormal;
${fog ? 'varying float vViewDepth;' : ''}
${shadows ? 'varying vec4 vShadowCoord;' : ''}
varying float vTopFace;
uniform vec3 backgroundColor;
uniform vec3 lightDirection;
uniform bool rawStateOutput;
${outlineKind === 'none' ? '' : getRegionOutlineUniformsShader(outlineKind)}
${outlineKind === 'none' ? '' : getRegionOutlineFunctionsShader(outlineKind)}
${shadows ? sceneShadowFragmentShader : ''}
${createSceneLightingShader(shadows)}
${fog ? sceneFogShader : ''}

void main() {
  vec3 color = rawStateOutput ? backgroundColor : lightSceneSurface(backgroundColor, vNormal${shadows ? ', vShadowCoord' : ''});
  ${outlineKind === 'none' ? '' : `vec4 outline = regionOutlineForUv(vGridUv);
  bool insideGrid = all(greaterThanEqual(vGridUv, vec2(0.0)))
    && all(lessThanEqual(vGridUv, vec2(1.0))) && vTopFace > 0.5;
  color = mix(color, outline.rgb, insideGrid ? outline.a : 0.0);`}
  gl_FragColor = vec4(${fog ? 'applySceneFog(color, vViewDepth)' : 'color'}, 1.0);
}
`;
}
