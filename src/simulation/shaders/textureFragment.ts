export const textureFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform vec2 fittedScale;
uniform vec3 backgroundColor;
varying vec2 vUv;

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

  gl_FragColor = texture2D(sourceTexture, sampleUv);
}
`;
