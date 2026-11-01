import { planetSurfaceCellShader } from './surfaceSampling';

export const surfaceColorSpaceShader = /* glsl */ `
vec3 surfaceSrgbToLinear(vec3 color) {
  return mix(color / 12.92, pow((color + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), color));
}
vec3 surfaceLinearToSrgb(vec3 color) {
  color = max(color, vec3(0.0));
  return mix(color * 12.92, 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), color));
}
`;

export function createSurfaceBlendedColorSamplingShader(planet = false) {
  const sample = (offset: string) => planet
    ? `planetSurfaceCell(${offset})` : `clamp(${offset}, ivec2(0), maximumCell)`;
  return /* glsl */ `
uniform highp sampler2D heightTexture;
uniform highp sampler2D blendedColorTexture;
uniform vec3 backgroundColor;
${surfaceColorSpaceShader}
${planet ? planetSurfaceCellShader : ''}
vec3 sampleSurfaceBlendedColor(vec2 uv) {
  vec2 samplePosition = uv * gridSize - 0.5;
  ivec2 cell = ivec2(floor(samplePosition));
  ivec2 maximumCell = ivec2(gridSize) - 1;
  ivec2 a = ${sample('cell')};
  ivec2 b = ${sample('cell + ivec2(1, 0)')};
  ivec2 c = ${sample('cell + ivec2(0, 1)')};
  ivec2 d = ${sample('cell + ivec2(1, 1)')};
  vec2 blend = fract(samplePosition);
  vec4 colorHeights = vec4(
    unpackSurfaceHeight(texelFetch(heightTexture, a, 0).ba),
    unpackSurfaceHeight(texelFetch(heightTexture, b, 0).ba),
    unpackSurfaceHeight(texelFetch(heightTexture, c, 0).ba),
    unpackSurfaceHeight(texelFetch(heightTexture, d, 0).ba)
  );
  // BA retains color's own filtered weights even when geometry smoothing differs.
  vec4 weights = colorHeights * vec4(
    (1.0 - blend.x) * (1.0 - blend.y), blend.x * (1.0 - blend.y),
    (1.0 - blend.x) * blend.y, blend.x * blend.y
  );
  vec3 color = surfaceSrgbToLinear(texelFetch(blendedColorTexture, a, 0).rgb) * weights.x
    + surfaceSrgbToLinear(texelFetch(blendedColorTexture, b, 0).rgb) * weights.y
    + surfaceSrgbToLinear(texelFetch(blendedColorTexture, c, 0).rgb) * weights.z
    + surfaceSrgbToLinear(texelFetch(blendedColorTexture, d, 0).rgb) * weights.w;
  float weight = dot(weights, vec4(1.0));
  return weight > 0.0 ? color / weight : surfaceSrgbToLinear(backgroundColor);
}
`;
}

export const surfaceBlendedColorSamplingShader = createSurfaceBlendedColorSamplingShader();
