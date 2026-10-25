import { getRegionOutlineFunctionsShader, getRegionOutlineUniformsShader } from './regionOutline';
import type { RuleSplitSelectorShaderKind } from './ruleSplitSelector';
import { landscapeShadowFragmentShader, landscapeShadowVertexUniformsShader } from './landscapeShadow';
import type { LandscapeShaderFeatures } from './landscapeVertex';

function createLandscapeLightingShader(shadows: boolean) {
  return /* glsl */ `
vec3 lightLandscapeSurface(vec3 color, vec3 surfaceNormal${shadows ? ', vec4 shadowCoord' : ''}) {
  float diffuse = max(dot(normalize(surfaceNormal), lightDirection), 0.0);
  ${shadows ? 'float visibility = landscapeShadowVisibility(shadowCoord, diffuse);' : ''}
  return color * (0.48 + 0.52 * diffuse${shadows ? ' * visibility' : ''});
}
`;
}

const landscapeFogShader = /* glsl */ `
uniform bool fogEnabled;
uniform vec3 fogColor;
uniform vec2 fogRange;

vec3 applyLandscapeFog(vec3 color, float viewDepth) {
  if (!fogEnabled || rawStateOutput) return color;
  float fog = smoothstep(fogRange.x, fogRange.y, viewDepth);
  return mix(color, fogColor, fog);
}
`;

export function createLandscapeFragmentShader(
  outlineKind: 'none' | RuleSplitSelectorShaderKind,
  { shadows = false, fog = false }: LandscapeShaderFeatures = {},
) {
  return /* glsl */ `
precision highp float;
precision highp int;
flat in vec3 vColor;
in vec3 vNormal;
in vec2 vGridUv;
${fog ? 'in float vViewDepth;' : ''}
${shadows ? 'in vec4 vShadowCoord;' : ''}
uniform vec3 lightDirection;
uniform bool rawStateOutput;
uniform bool landscapeClayEnabled;
uniform vec3 landscapeClayColor;
out vec4 outputColor;
${outlineKind === 'none' ? '' : getRegionOutlineUniformsShader(outlineKind)}
${outlineKind === 'none' ? '' : getRegionOutlineFunctionsShader(outlineKind)}
${shadows ? landscapeShadowFragmentShader : ''}
${createLandscapeLightingShader(shadows)}
${fog ? landscapeFogShader : ''}

void main() {
  vec3 baseColor = landscapeClayEnabled ? landscapeClayColor : vColor;
  vec3 color = rawStateOutput ? vColor : lightLandscapeSurface(baseColor, vNormal${shadows ? ', vShadowCoord' : ''});
  ${outlineKind === 'none' ? '' : `vec4 outline = regionOutlineForUv(vGridUv);
  color = mix(color, outline.rgb, outline.a);`}
  outputColor = vec4(${fog ? 'applyLandscapeFog(color, vViewDepth)' : 'color'}, 1.0);
}
`;
}

export function createLandscapeGroundVertexShader(
  { shadows = false, fog = false }: LandscapeShaderFeatures = {},
) {
  return /* glsl */ `
uniform vec2 gridSize;
${shadows ? landscapeShadowVertexUniformsShader : ''}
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
  ${shadows ? 'vShadowCoord = landscapeShadowMatrix * vec4(worldPosition.xyz + worldNormal * landscapeShadowNormalBias, 1.0);' : ''}
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  ${fog ? 'vViewDepth = -viewPosition.z;' : ''}
  gl_Position = projectionMatrix * viewPosition;
}
`;
}

export function createLandscapeGroundFragmentShader(
  outlineKind: 'none' | RuleSplitSelectorShaderKind,
  { shadows = false, fog = false }: LandscapeShaderFeatures = {},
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
${shadows ? landscapeShadowFragmentShader : ''}
${createLandscapeLightingShader(shadows)}
${fog ? landscapeFogShader : ''}

void main() {
  vec3 color = rawStateOutput ? backgroundColor : lightLandscapeSurface(backgroundColor, vNormal${shadows ? ', vShadowCoord' : ''});
  ${outlineKind === 'none' ? '' : `vec4 outline = regionOutlineForUv(vGridUv);
  bool insideGrid = all(greaterThanEqual(vGridUv, vec2(0.0)))
    && all(lessThanEqual(vGridUv, vec2(1.0))) && vTopFace > 0.5;
  color = mix(color, outline.rgb, insideGrid ? outline.a : 0.0);`}
  gl_FragColor = vec4(${fog ? 'applyLandscapeFog(color, vViewDepth)' : 'color'}, 1.0);
}
`;
}
