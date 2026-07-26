export const volumeLineageMutationFragmentShader = /* glsl */ `
precision highp float;

uniform sampler2D stateTexture;
uniform float lineageId;
uniform int mutationMode;

in vec2 vUv;

out vec4 outputColor;

const float BYTE_SCALE = 255.0;

void main() {
  vec4 cell = texture(stateTexture, vUv);

  if (mutationMode == 1) {
    outputColor = vec4(cell.rgb, 0.0);
    return;
  }

  float cellLineageId = floor(cell.a * BYTE_SCALE + 0.5);
  float shouldRemove =
    1.0 - step(0.5, abs(cellLineageId - lineageId));

  outputColor = mix(cell, vec4(0.0), shouldRemove);
}
`;
