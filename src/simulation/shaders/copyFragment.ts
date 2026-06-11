export const copyFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
varying vec2 vUv;

void main() {
  float state = texture2D(sourceTexture, vUv).r;
  gl_FragColor = vec4(state, 0.0, 0.0, 1.0);
}
`;
