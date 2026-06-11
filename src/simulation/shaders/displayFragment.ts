export const displayFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform vec2 gridSize;
varying vec2 vUv;

void main() {
  float alive = texture2D(stateTexture, vUv).r;
  vec2 cellUv = fract(vUv * gridSize);
  vec2 gridLine = smoothstep(vec2(0.0), vec2(0.035), cellUv) *
    (1.0 - smoothstep(vec2(0.965), vec2(1.0), cellUv));
  float gridMask = gridLine.x * gridLine.y;

  vec3 deadColor = vec3(0.025, 0.028, 0.034);
  vec3 liveColor = vec3(0.82, 0.96, 0.78);
  vec3 glowColor = vec3(0.16, 0.62, 0.85);
  vec3 color = mix(deadColor, liveColor, alive);
  color += alive * glowColor * 0.22;
  color *= mix(0.72, 1.0, gridMask);

  gl_FragColor = vec4(color, 1.0);
}
`;
