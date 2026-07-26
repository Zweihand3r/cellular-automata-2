export const volumeCopyFragmentShader = /* glsl */ `
precision highp float;

uniform sampler2D sourceTexture;

in vec2 vUv;

out vec4 outputColor;

void main() {
  outputColor = texture(sourceTexture, vUv);
}
`;
