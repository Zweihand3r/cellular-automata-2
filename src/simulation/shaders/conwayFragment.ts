export const conwayFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform vec2 gridSize;
uniform bool wrapGrid;
varying vec2 vUv;

float cellAt(vec2 offset) {
  vec2 sampleUv = vUv + offset / gridSize;

  if (wrapGrid) {
    sampleUv = fract(sampleUv);
  } else if (
    sampleUv.x < 0.0 ||
    sampleUv.y < 0.0 ||
    sampleUv.x >= 1.0 ||
    sampleUv.y >= 1.0
  ) {
    return 0.0;
  }

  return step(0.5, texture2D(stateTexture, sampleUv).r);
}

void main() {
  float neighbors =
    cellAt(vec2(-1.0, -1.0)) +
    cellAt(vec2( 0.0, -1.0)) +
    cellAt(vec2( 1.0, -1.0)) +
    cellAt(vec2(-1.0,  0.0)) +
    cellAt(vec2( 1.0,  0.0)) +
    cellAt(vec2(-1.0,  1.0)) +
    cellAt(vec2( 0.0,  1.0)) +
    cellAt(vec2( 1.0,  1.0));

  float alive = cellAt(vec2(0.0));
  float survives = alive * step(1.5, neighbors) * step(neighbors, 3.5);
  float born = (1.0 - alive) * step(2.5, neighbors) * step(neighbors, 3.5);
  float nextState = max(survives, born);

  gl_FragColor = vec4(nextState, 0.0, 0.0, 1.0);
}
`;
