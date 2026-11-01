import { cellFillMaskShader } from './cellSizing';
import { viewportTransformShader } from './viewportTransform';

export const textureFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform vec2 gridSize;
uniform vec3 cellBackgroundColor;
uniform float cellShape;
varying vec2 vUv;

${cellFillMaskShader}
${viewportTransformShader}

void main() {
  vec2 sampleUv = viewportGridUv(vUv);
  if (outsideGridBounds(sampleUv)) {
    gl_FragColor = vec4(cellBackgroundColor, 1.0);
    return;
  }

  vec4 sourceColor = texture2D(sourceTexture, sampleUv);

  gl_FragColor = vec4(
    applyCellFillMask(
      sourceColor,
      sampleUv,
      gridSize,
      cellBackgroundColor,
      cellShape
    ),
    1.0
  );
}
`;
