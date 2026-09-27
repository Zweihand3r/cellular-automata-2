export const stateTextureDisplayFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform vec3 backgroundColor;
varying vec2 vUv;

const float HALF_BYTE = 0.5 / 255.0;

void main() {
  vec3 stateColor = texture2D(stateTexture, vUv).rgb;
  float hasStateData = step(
    HALF_BYTE,
    max(stateColor.r, max(stateColor.g, stateColor.b))
  );

  gl_FragColor = vec4(
    mix(backgroundColor, stateColor, hasStateData),
    1.0
  );
}
`;
