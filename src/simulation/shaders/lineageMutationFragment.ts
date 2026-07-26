export const lineageMutationFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform float lineageId;
uniform int mutationMode;
varying vec2 vUv;

const float BYTE_SCALE = 255.0;
const float MAX_LINEAGE_ID = 7.0;

float lineageIdFor(float lineage) {
  float decodedLineageId = floor(lineage * BYTE_SCALE + 0.5);
  float isValid = step(0.0, decodedLineageId) * step(decodedLineageId, MAX_LINEAGE_ID);

  return isValid > 0.5 ? decodedLineageId : 0.0;
}

void main() {
  vec4 cell = texture2D(stateTexture, vUv);

  if (mutationMode == 1) {
    gl_FragColor = vec4(cell.rgb, 0.0);
    return;
  }

  float cellLineageId = lineageIdFor(cell.a);
  float shouldRemove = 1.0 - step(0.5, abs(cellLineageId - lineageId));

  gl_FragColor = mix(cell, vec4(0.0), shouldRemove);
}
`;
