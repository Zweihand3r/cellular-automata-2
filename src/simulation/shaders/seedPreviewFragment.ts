export const seedPreviewFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform sampler2D seedTexture;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform vec2 fittedScale;
uniform vec3 backgroundColor;
uniform vec3 previewColor;
uniform float baseDim;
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

  vec2 worldUv = viewportOrigin + fittedUv / viewportZoom;
  vec4 baseColor = texture2D(sourceTexture, worldUv);
  float previewMask = texture2D(seedTexture, worldUv).r;
  vec3 dimmedBase = baseColor.rgb * baseDim;

  gl_FragColor = vec4(mix(dimmedBase, previewColor, step(0.5, previewMask)), 1.0);
}
`;
