import { surfaceHeightPackingShader } from './surfaceHeight';
import { planetDirectionShader } from './surfaceSampling';
import { sceneShadowVertexUniformsShader } from './sceneShadow';

export function createPlanetColumnVertexShader(shadows = false) {
  return /* glsl */ `
precision highp float;
precision highp int;
in vec3 position;
in vec3 normal;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
uniform vec2 gridSize;
uniform float heightScale;
uniform highp sampler2D heightTexture;
uniform sampler2D colorTexture;
uniform vec3 backgroundColor;
uniform bool rawStateOutput;
uniform bool sceneClayEnabled;
uniform vec3 sceneClayColor;
uniform vec3 lightDirection;
${shadows ? `uniform mat4 modelMatrix;
${sceneShadowVertexUniformsShader}
out vec4 vShadowCoord;` : ''}
flat out vec3 vColor;
out vec3 vNormal;
out vec2 vGridUv;
out float vSunHeight;
${surfaceHeightPackingShader}
${planetDirectionShader}

void main() {
  // Bottom faces are internal; zero-height cells retain only their ground cap.
  if (normal.y < -0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  int columns = int(gridSize.x);
  ivec2 cell = ivec2(gl_InstanceID % columns, gl_InstanceID / columns);
  float height = unpackSurfaceHeight(texelFetch(heightTexture, cell, 0));
  if (height <= 0.00001 && abs(normal.y) < 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec2 center = (vec2(cell) + 0.5) / gridSize;
  // Reverse local Z to preserve the box winding in longitude/latitude coordinates.
  vGridUv = (vec2(cell) + vec2(position.x, -position.z) + 0.5) / gridSize;
  vec3 surfacePosition = planetDirection(vGridUv) * (1.0 + (position.y + 0.5) * height * heightScale);

  // Latitude rings form trapezoids; keep each face normal aligned with its corners.
  float halfLongitudeCosine = cos(3.141592653589793 / gridSize.x);
  vec3 surfaceNormal;
  if (normal.y > 0.5) {
    float longitude = center.x * 6.283185307179586;
    float latitude = (1.0 - center.y) * 3.141592653589793;
    surfaceNormal = vec3(-cos(longitude) * sin(latitude), cos(latitude) * halfLongitudeCosine, sin(longitude) * sin(latitude));
  } else if (abs(normal.x) > 0.5) {
    float longitude = vGridUv.x * 6.283185307179586;
    surfaceNormal = vec3(sin(longitude), 0.0, cos(longitude)) * normal.x;
  } else {
    float longitude = center.x * 6.283185307179586;
    float latitude = (1.0 - vGridUv.y) * 3.141592653589793;
    surfaceNormal = -normal.z * vec3(cos(longitude) * cos(latitude), halfLongitudeCosine * sin(latitude), -sin(longitude) * cos(latitude));
  }
  surfaceNormal = normalize(surfaceNormal);
  vNormal = normalize(normalMatrix * surfaceNormal);
  // Walls share their cell's local up, so a building is in day or night as a whole.
  vSunHeight = dot(normalize(normalMatrix * planetDirection(center)), lightDirection);
  vColor = backgroundColor;
  if (!rawStateOutput && sceneClayEnabled) vColor = sceneClayColor;
  else if (height > 0.00001) vColor = texelFetch(colorTexture, cell, 0).rgb;
  ${shadows ? `vShadowCoord = sceneShadowMatrix
    * modelMatrix * vec4(surfacePosition + surfaceNormal * sceneShadowNormalBias, 1.0);` : ''}
  gl_Position = projectionMatrix * modelViewMatrix * vec4(surfacePosition, 1.0);
}
`;
}
