import { SCENE_DAY_AMBIENT } from '../../../constants/scene';
import { sceneShadowFragmentShader, sceneShadowVertexUniformsShader } from '../../shaders/sceneShadow';

export function createVolumeGroundVertexShader(shadows: boolean) {
  return /* glsl */ `
precision highp float;

in vec3 position;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
${shadows ? `${sceneShadowVertexUniformsShader}
out vec4 vShadowCoord;` : ''}
out vec2 vGroundPosition;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vGroundPosition = worldPosition.xz;
  ${shadows ? `// Offset along the floor's up normal so it does not shadow itself.
  vShadowCoord = sceneShadowMatrix
    * vec4(worldPosition.xyz + vec3(0.0, sceneShadowNormalBias, 0.0), 1.0);` : ''}
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;
}

/**
 * Colored like the 2.5D ground: Background lit in display RGB with the scene's day ambient
 * plus directional light, so the floor reads clearly darker than the backdrop even without
 * shadows. Voxel shadows dim the directional term when Shadows is on. The floor fades into
 * the backdrop instead of ending at a visible edge, so its outer color is the clear color.
 */
export function createVolumeGroundFragmentShader(shadows: boolean) {
  return /* glsl */ `
precision highp float;

in vec2 vGroundPosition;
${shadows ? 'in vec4 vShadowCoord;' : ''}
uniform vec3 groundColor;
uniform vec3 lightDirection;
uniform vec2 groundFade;
out vec4 outputColor;

${shadows ? sceneShadowFragmentShader : ''}

void main() {
  float diffuse = max(normalize(lightDirection).y, 0.0);
  float illumination = ${SCENE_DAY_AMBIENT.toFixed(2)}
    + diffuse * ${(1 - SCENE_DAY_AMBIENT).toFixed(2)}${shadows
      ? ' * sceneShadowVisibility(vShadowCoord, diffuse)' : ''};
  float fade = smoothstep(groundFade.x, groundFade.y, length(vGroundPosition));
  outputColor = vec4(mix(groundColor * illumination, groundColor, fade), 1.0);
}
`;
}
