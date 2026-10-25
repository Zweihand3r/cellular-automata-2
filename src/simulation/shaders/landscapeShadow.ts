export const landscapeShadowVertexUniformsShader = /* glsl */ `
uniform mat4 landscapeShadowMatrix;
uniform float landscapeShadowNormalBias;
`;

export const landscapeShadowFragmentShader = /* glsl */ `
uniform bool landscapeShadowsEnabled;
uniform highp sampler2D landscapeShadowMap;
uniform float landscapeShadowBias;
uniform vec2 landscapeShadowTexelSize;

float compareLandscapeShadowDepth(vec2 uv, vec3 projected, vec2 depthGradient) {
  vec2 halfTexel = landscapeShadowTexelSize * 0.5;
  vec2 sampleUv = clamp(uv, halfTexel, vec2(1.0) - halfTexel);
  // Compare at this texel's position on the receiver, rather than the center depth.
  float depth = projected.z + dot(depthGradient, sampleUv - projected.xy) - landscapeShadowBias;
  return step(depth, texture(landscapeShadowMap, sampleUv).r);
}

float landscapeShadowVisibility(vec4 shadowCoord, float diffuse) {
  if (!landscapeShadowsEnabled || rawStateOutput) return 1.0;
  vec3 projected = shadowCoord.xyz / shadowCoord.w;
  // Derivatives must precede per-fragment branches, including the light-facing test.
  vec3 receiverNormal = cross(dFdx(projected), dFdy(projected));
  float normalScale = max(max(abs(receiverNormal.x), abs(receiverNormal.y)), abs(receiverNormal.z));
  vec2 depthGradient = vec2(0.0);
  if (abs(receiverNormal.z) > normalScale * 0.0001) {
    depthGradient = -receiverNormal.xy / receiverNormal.z;
  }
  if (diffuse <= 0.0 || any(lessThan(projected, vec3(0.0))) || any(greaterThan(projected, vec3(1.0)))) {
    return 1.0;
  }

  vec2 texelPosition = projected.xy / landscapeShadowTexelSize - 0.5;
  vec2 blend = fract(texelPosition);
  vec2 uv = (floor(texelPosition) + 0.5) * landscapeShadowTexelSize;
  float a = compareLandscapeShadowDepth(uv, projected, depthGradient);
  float b = compareLandscapeShadowDepth(uv + vec2(landscapeShadowTexelSize.x, 0.0), projected, depthGradient);
  float c = compareLandscapeShadowDepth(uv + vec2(0.0, landscapeShadowTexelSize.y), projected, depthGradient);
  float d = compareLandscapeShadowDepth(uv + landscapeShadowTexelSize, projected, depthGradient);
  return mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
}
`;

export const landscapeShadowDepthFragmentShader = /* glsl */ `
precision highp float;
out vec4 outputColor;
void main() {
  outputColor = vec4(1.0);
}
`;
