export const textureFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
varying vec2 vUv;

void main() {
  vec2 sampleUv = viewportOrigin + vUv / viewportZoom;

  gl_FragColor = texture2D(sourceTexture, sampleUv);
}
`;
