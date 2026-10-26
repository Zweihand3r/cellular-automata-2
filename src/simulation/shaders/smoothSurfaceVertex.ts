import { surfaceHeightSamplingShader } from './surfaceHeight';
import { sceneShadowVertexUniformsShader } from './sceneShadow';
import type { SurfaceShaderFeatures } from './surfaceVertex';

export function createSmoothSurfaceVertexShader({ shadows = false, fog = false }: SurfaceShaderFeatures = {}) {
  return /* glsl */ `
precision highp float;
precision highp int;
in vec3 position;
in vec3 normal;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
uniform vec2 gridSize;
${shadows ? 'uniform mat4 modelMatrix;' : ''}
${shadows ? sceneShadowVertexUniformsShader : ''}
out vec3 vNormal;
out vec2 vGridUv;
out float vSurfaceHeight;
${fog ? 'out float vViewDepth;' : ''}
${shadows ? 'out vec4 vShadowCoord;' : ''}
${surfaceHeightSamplingShader}
void main() {
  vGridUv = vec2(position.x + 0.5, 0.5 - position.z);
  float height = sampleSurfaceHeight(vGridUv);
  vec3 surfaceNormal = normal;
  if (normal.y > 0.5) {
    vec2 stepUv = 0.5 / gridSize;
    float left = sampleSurfaceHeight(vGridUv - vec2(stepUv.x, 0.0));
    float right = sampleSurfaceHeight(vGridUv + vec2(stepUv.x, 0.0));
    float up = sampleSurfaceHeight(vGridUv - vec2(0.0, stepUv.y));
    float down = sampleSurfaceHeight(vGridUv + vec2(0.0, stepUv.y));
    surfaceNormal = normalize(vec3(left - right, 1.0, down - up));
  }
  // Top vertices have y = 1; skirt bases have y = 0 and meet the existing ground.
  vec3 worldPosition = vec3(position.x * gridSize.x, height * position.y, position.z * gridSize.y);
  vSurfaceHeight = worldPosition.y;
  vNormal = normalize(normalMatrix * surfaceNormal);
  ${shadows ? `vShadowCoord = sceneShadowMatrix
    * (modelMatrix * vec4(worldPosition + surfaceNormal * sceneShadowNormalBias, 1.0));` : ''}
  vec4 viewPosition = modelViewMatrix * vec4(worldPosition, 1.0);
  ${fog ? 'vViewDepth = -viewPosition.z;' : ''}
  gl_Position = projectionMatrix * viewPosition;
}
`;
}
