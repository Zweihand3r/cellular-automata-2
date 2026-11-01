import { SURFACE_GROUND_COLOR_BLEND_HEIGHT } from '../../constants/surface';
import { createSurfaceBlendedColorSamplingShader } from './surfaceColor';
import { createSurfaceHeightSamplingShader, surfaceHeightPackingShader } from './surfaceHeight';
import { planetSurfaceCellShader } from './surfaceSampling';
import { createSceneLightingShader } from './surfaceFragment';
import { sceneShadowFragmentShader, sceneShadowVertexUniformsShader } from './sceneShadow';
import { getRegionOutlineFunctionsShader, getRegionOutlineUniformsShader } from './regionOutline';
import type { RuleSplitSelectorShaderKind } from './ruleSplitSelector';

export function createPlanetLandscapeVertexShader(shadows = false, lighting = true) {
  return /* glsl */ `
precision highp float;
precision highp int;
in vec3 position;
in vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform vec2 gridSize;
uniform float heightScale;
${lighting ? 'uniform mat3 normalMatrix;\nout vec3 vNormal;' : ''}
${shadows ? `uniform mat4 modelMatrix;
${sceneShadowVertexUniformsShader}
out vec4 vShadowCoord;` : ''}
out vec2 vGridUv;
out float vSurfaceHeight;
${createSurfaceHeightSamplingShader(true)}

vec3 planetDirection(vec2 point) {
  float longitude = fract(point.x) * 6.283185307179586;
  float latitude = (1.0 - clamp(point.y, 0.0, 1.0)) * 3.141592653589793;
  return vec3(-cos(longitude) * sin(latitude), cos(latitude), sin(longitude) * sin(latitude));
}

float planetHeight(vec2 point) {
  // Close both poles at the base radius, fading displacement over one latitude cell.
  float poleDistance = min(clamp(point.y, 0.0, 1.0), 1.0 - clamp(point.y, 0.0, 1.0));
  return sampleSurfaceHeight(point) * smoothstep(0.0, 1.0, poleDistance * gridSize.y);
}

vec3 planetPoint(vec2 point) {
  return planetDirection(point) * (1.0 + planetHeight(point) * heightScale);
}

void main() {
  vGridUv = uv;
  vSurfaceHeight = planetHeight(uv);
  vec3 radial = normalize(position);
  vec3 surfacePosition = radial * (1.0 + vSurfaceHeight * heightScale);
  ${lighting || shadows ? `vec3 surfaceNormal = radial;
  if (uv.y > 0.000001 && uv.y < 0.999999) {
    vec2 stepUv = 0.5 / gridSize;
    vec3 alongLongitude = planetPoint(uv + vec2(stepUv.x, 0.0)) - planetPoint(uv - vec2(stepUv.x, 0.0));
    vec3 alongLatitude = planetPoint(uv + vec2(0.0, stepUv.y)) - planetPoint(uv - vec2(0.0, stepUv.y));
    surfaceNormal = normalize(cross(alongLongitude, alongLatitude));
  }` : ''}
  ${lighting ? 'vNormal = normalize(normalMatrix * surfaceNormal);' : ''}
  ${shadows ? `vShadowCoord = sceneShadowMatrix
    * modelMatrix * vec4(surfacePosition + surfaceNormal * sceneShadowNormalBias, 1.0);` : ''}
  gl_Position = projectionMatrix * modelViewMatrix * vec4(surfacePosition, 1.0);
}
`;
}

export function createPlanetLandscapeFragmentShader(
  outlineKind: 'none' | RuleSplitSelectorShaderKind,
  blendedColors: boolean,
  shadows = false,
  lighting = true,
) {
  return /* glsl */ `
precision highp float;
precision highp int;
uniform sampler2D colorTexture;
uniform bool rawStateOutput;
uniform bool sceneClayEnabled;
uniform vec3 sceneClayColor;
${lighting ? 'in vec3 vNormal;\nuniform vec3 lightDirection;' : ''}
in vec2 vGridUv;
in float vSurfaceHeight;
${shadows ? 'in vec4 vShadowCoord;' : ''}
${outlineKind === 'none' ? 'uniform vec2 gridSize;' : getRegionOutlineUniformsShader(outlineKind)}
${outlineKind === 'none' ? '' : getRegionOutlineFunctionsShader(outlineKind)}
${blendedColors ? surfaceHeightPackingShader + createSurfaceBlendedColorSamplingShader(true) : planetSurfaceCellShader}
${shadows ? sceneShadowFragmentShader : ''}
${lighting ? createSceneLightingShader(shadows) : ''}
out vec4 outputColor;

void main() {
  vec3 color;
  if (!rawStateOutput && sceneClayEnabled) {
    color = sceneClayColor;
  } else {
    ${blendedColors ? `vec3 linearColor = sampleSurfaceBlendedColor(vGridUv);
    float groundBlend = smoothstep(0.0, ${SURFACE_GROUND_COLOR_BLEND_HEIGHT.toFixed(1)}, vSurfaceHeight);
    color = surfaceLinearToSrgb(mix(surfaceSrgbToLinear(backgroundColor), linearColor, groundBlend));`
    : 'color = texelFetch(colorTexture, planetSurfaceCell(ivec2(floor(vGridUv * gridSize))), 0).rgb;'}
  }
  ${lighting ? `if (!rawStateOutput) color = lightSceneSurface(color, vNormal${shadows ? ', vShadowCoord' : ''});` : ''}
  ${outlineKind === 'none' ? '' : `vec4 outline = regionOutlineForUv(vGridUv);
  color = mix(color, outline.rgb, outline.a);`}
  outputColor = vec4(color, 1.0);
}
`;
}
