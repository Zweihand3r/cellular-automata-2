import { cellFillMaskShader } from './cellSizing';

export const selectionImageFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform vec2 selectionOrigin;
uniform vec2 selectionSize;
uniform vec2 gridSize;
uniform vec3 cellBackgroundColor;
uniform float cellShape;
varying vec2 vUv;

${cellFillMaskShader}

void main() {
  vec2 sampleUv = selectionOrigin + vUv * selectionSize;
  vec4 sourceColor = texture2D(sourceTexture, sampleUv);
  gl_FragColor = vec4(
    applyCellFillMask(sourceColor, sampleUv, gridSize, cellBackgroundColor, cellShape),
    1.0
  );
}
`;
