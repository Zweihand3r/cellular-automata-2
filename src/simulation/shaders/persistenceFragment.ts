import { cellStateShader } from '../cellState';

export const persistenceFragmentShader = /* glsl */ `
uniform sampler2D currentTexture;
uniform sampler2D previousPersistenceTexture;
uniform sampler2D stateTexture;
uniform vec3 backgroundColor;
uniform float persistenceAmount;
varying vec2 vUv;

${cellStateShader}

void main() {
  vec3 currentColor = texture2D(currentTexture, vUv).rgb;
  vec3 previousColor = texture2D(previousPersistenceTexture, vUv).rgb;
  float alive = isAliveCellState(texture2D(stateTexture, vUv).r);
  vec3 fadedPrevious = mix(backgroundColor, previousColor, persistenceAmount);
  float deadPersistenceWeight = (1.0 - alive) * persistenceAmount;
  vec3 color = mix(currentColor, fadedPrevious, deadPersistenceWeight);

  gl_FragColor = vec4(color, 1.0);
}
`;
