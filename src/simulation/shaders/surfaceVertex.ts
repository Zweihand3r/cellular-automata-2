import { createSurfaceHeightShader } from './surfaceHeight';
import { sceneShadowVertexUniformsShader } from './sceneShadow';
import type { RuleSplitSelectorShaderKind } from './ruleSplitSelector';

export type SurfaceShaderFeatures = {
  shadows?: boolean;
  fog?: boolean;
  blendedColors?: boolean;
  /** Planet surfaces light night and the planet's own shadow from each point's local up. */
  planet?: boolean;
};

export function createColumnSurfaceVertexShader(
  selectorKind: 'none' | RuleSplitSelectorShaderKind,
  { shadows = false, fog = false }: SurfaceShaderFeatures = {},
) {
  return /* glsl */ `
precision highp float;
precision highp int;

in vec3 position;
in vec3 normal;
uniform mat4 modelViewMatrix;
${shadows ? 'uniform mat4 modelMatrix;' : ''}
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
uniform sampler2D colorTexture;
${shadows ? sceneShadowVertexUniformsShader : ''}

flat out vec3 vColor;
out vec3 vNormal;
out vec2 vGridUv;
${fog ? 'out float vViewDepth;' : ''}
${shadows ? 'out vec4 vShadowCoord;' : ''}

${createSurfaceHeightShader(selectorKind)}

void main() {
  int columns = int(gridSize.x);
  ivec2 cell = ivec2(gl_InstanceID % columns, gl_InstanceID / columns);
  vec4 color = texelFetch(colorTexture, cell, 0);
  float height = surfaceHeightForCell(cell);
  // Lift the center by half the height so every column stays anchored to y = 0.
  vec3 worldPosition = vec3(
    float(cell.x) + 0.5 - gridSize.x * 0.5 + position.x,
    (position.y + 0.5) * height,
    -(float(cell.y) + 0.5 - gridSize.y * 0.5) + position.z
  );
  vGridUv = vec2(worldPosition.x, -worldPosition.z) / gridSize + 0.5;
  vColor = color.rgb;
  vNormal = normalize(normalMatrix * normal);
  ${shadows ? `vShadowCoord = sceneShadowMatrix
    * (modelMatrix * vec4(worldPosition + normal * sceneShadowNormalBias, 1.0));` : ''}
  vec4 viewPosition = modelViewMatrix * vec4(worldPosition, 1.0);
  ${fog ? 'vViewDepth = -viewPosition.z;' : ''}
  gl_Position = height > 0.00001
    ? projectionMatrix * viewPosition
    : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
}
