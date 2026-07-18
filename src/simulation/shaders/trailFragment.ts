import { cellStateShader } from '../cellState';

export const trailFragmentShader = /* glsl */ `
uniform sampler2D currentTexture;
uniform sampler2D previousTrailTexture;
uniform sampler2D stateTexture;
uniform vec3 backgroundColor;
uniform float trailAmount;
varying vec2 vUv;

${cellStateShader}

void main() {
  vec3 currentColor = texture2D(currentTexture, vUv).rgb;
  vec3 previousColor = texture2D(previousTrailTexture, vUv).rgb;
  float alive = isAliveCellState(texture2D(stateTexture, vUv).r);
  vec3 fadedPrevious = mix(backgroundColor, previousColor, trailAmount);
  float deadTrailWeight = (1.0 - alive) * trailAmount;
  vec3 color = mix(currentColor, fadedPrevious, deadTrailWeight);

  gl_FragColor = vec4(color, 1.0);
}
`;
