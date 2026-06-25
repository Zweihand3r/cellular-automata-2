export const fitTextureFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform vec2 fittedScale;
uniform vec3 backgroundColor;
varying vec2 vUv;

void main() {
  vec2 offset = (vec2(1.0) - fittedScale) * 0.5;
  vec2 sampleUv = (vUv - offset) / fittedScale;

  if (
    sampleUv.x < 0.0 ||
    sampleUv.x > 1.0 ||
    sampleUv.y < 0.0 ||
    sampleUv.y > 1.0
  ) {
    gl_FragColor = vec4(backgroundColor, 1.0);
    return;
  }

  gl_FragColor = texture2D(sourceTexture, sampleUv);
}
`;
