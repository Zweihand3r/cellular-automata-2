export const sceneShadowVertexUniformsShader = /* glsl */ `
uniform mat4 sceneShadowMatrix;
uniform float sceneShadowNormalBias;
`;

export const sceneShadowFragmentShader = /* glsl */ `
uniform bool sceneShadowsEnabled;
uniform highp sampler2D sceneShadowMap;
uniform float sceneShadowBias;
uniform vec2 sceneShadowTexelSize;

float compareSceneShadowDepth(vec2 uv, vec3 projected, vec2 depthGradient) {
  vec2 halfTexel = sceneShadowTexelSize * 0.5;
  vec2 sampleUv = clamp(uv, halfTexel, vec2(1.0) - halfTexel);
  // Compare at this texel's position on the receiver, rather than the center depth.
  float depth = projected.z + dot(depthGradient, sampleUv - projected.xy) - sceneShadowBias;
  return step(depth, texture(sceneShadowMap, sampleUv).r);
}

// Callers skip lighting entirely for raw output, so only the enabled flag gates sampling.
float sceneShadowVisibility(vec4 shadowCoord, float diffuse) {
  if (!sceneShadowsEnabled) return 1.0;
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

  vec2 texelPosition = projected.xy / sceneShadowTexelSize - 0.5;
  vec2 blend = fract(texelPosition);
  vec2 uv = (floor(texelPosition) + 0.5) * sceneShadowTexelSize;
  float a = compareSceneShadowDepth(uv, projected, depthGradient);
  float b = compareSceneShadowDepth(uv + vec2(sceneShadowTexelSize.x, 0.0), projected, depthGradient);
  float c = compareSceneShadowDepth(uv + vec2(0.0, sceneShadowTexelSize.y), projected, depthGradient);
  float d = compareSceneShadowDepth(uv + sceneShadowTexelSize, projected, depthGradient);
  return mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
}
`;

export const sceneShadowDepthFragmentShader = /* glsl */ `
precision highp float;
out vec4 outputColor;
void main() {
  outputColor = vec4(1.0);
}
`;

export const smoothSurfaceShadowDepthFragmentShader = /* glsl */ `
precision highp float;
in float vSurfaceHeight;
out vec4 outputColor;
void main() {
  if (vSurfaceHeight <= 0.00001) discard;
  outputColor = vec4(1.0);
}
`;
