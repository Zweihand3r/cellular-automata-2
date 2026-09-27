import { cellFillMaskShader } from './cellSizing';

export const textureFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform vec2 fittedScale;
uniform vec2 gridSize;
uniform vec3 backgroundColor;
uniform vec3 cellBackgroundColor;
uniform float cellShape;
varying vec2 vUv;

${cellFillMaskShader}

void main() {
  vec2 offset = (vec2(1.0) - fittedScale) * 0.5;
  vec2 fittedUv = (vUv - offset) / fittedScale;

  if (
    fittedUv.x < 0.0 ||
    fittedUv.x > 1.0 ||
    fittedUv.y < 0.0 ||
    fittedUv.y > 1.0
  ) {
    gl_FragColor = vec4(backgroundColor, 1.0);
    return;
  }

  vec2 sampleUv = viewportOrigin + fittedUv / viewportZoom;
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
