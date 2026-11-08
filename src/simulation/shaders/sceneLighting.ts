import {
  SCENE_DAY_AMBIENT,
  SCENE_MOONLIGHT_COLOR,
  SCENE_NIGHT_AMBIENT,
  SCENE_NIGHT_DESATURATION,
  SCENE_NIGHT_TINT_STRENGTH,
} from '../../constants/scene';

const glslFloat = (value: number) => value.toFixed(4);

/**
 * Night treatment shared by raised scene surfaces and the planet atmosphere.
 * Colors are display (sRGB) values, matching the scene lighting. Night only
 * affects places where the sun is low or set (by face on Plane, by local horizon
 * on planets), so sunlit places and their cast shadows keep the day look.
 */
export const sceneNightShader = /* glsl */ `
uniform float sceneNightAmount;

float sceneNightFactor(float sunCosine) {
  return sceneNightAmount * (1.0 - smoothstep(-0.05, 0.25, sunCosine));
}

vec3 sceneAmbientColor(vec3 color, float night) {
  float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
  vec3 ambient = mix(color, vec3(luminance), ${glslFloat(SCENE_NIGHT_DESATURATION)} * night);
  ambient *= mix(vec3(1.0), vec3(${SCENE_MOONLIGHT_COLOR.map(glslFloat).join(', ')}), ${glslFloat(SCENE_NIGHT_TINT_STRENGTH)} * night);
  return ambient * mix(${glslFloat(SCENE_DAY_AMBIENT)}, ${glslFloat(SCENE_NIGHT_AMBIENT)}, night);
}
`;

/**
 * Ambient plus directional sunlight; requires a `lightDirection` uniform in the same space as the normal.
 * Planet surfaces also pass `sunHeight`, the sun's cosine against the point's local up. Night and
 * the planet's own shadow then follow where a point sits on the planet rather than which way its
 * face points, so building walls facing the sun from the night side stay dark.
 */
export function createSceneLightingShader(shadows: boolean, planet = false) {
  const parameters = [
    'vec3 color',
    'vec3 surfaceNormal',
    ...(planet ? ['float sunHeight'] : []),
    ...(shadows ? ['vec4 shadowCoord'] : []),
  ].join(', ');
  return /* glsl */ `
${sceneNightShader}
vec3 lightSceneSurface(${parameters}) {
  float sunCosine = dot(normalize(surfaceNormal), lightDirection);
  float diffuse = max(sunCosine, 0.0)${planet ? ' * smoothstep(-0.02, 0.02, sunHeight)' : ''};
  ${shadows ? 'float visibility = sceneShadowVisibility(shadowCoord, diffuse);' : ''}
  return sceneAmbientColor(color, sceneNightFactor(${planet ? 'sunHeight' : 'sunCosine'}))
    + color * ${glslFloat(1 - SCENE_DAY_AMBIENT)} * diffuse${shadows ? ' * visibility' : ''};
}
`;
}
