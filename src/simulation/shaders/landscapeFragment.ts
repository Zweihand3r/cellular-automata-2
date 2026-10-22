import { getRegionOutlineFunctionsShader, getRegionOutlineUniformsShader } from './regionOutline';
import type { RuleSplitSelectorShaderKind } from './ruleSplitSelector';

export function createLandscapeFragmentShader(outlineKind: 'none' | RuleSplitSelectorShaderKind) {
  return /* glsl */ `
precision highp float;
precision highp int;
flat in vec3 vColor;
in vec3 vNormal;
in vec2 vGridUv;
uniform vec3 lightDirection;
uniform bool rawStateOutput;
out vec4 outputColor;
${outlineKind === 'none' ? '' : getRegionOutlineUniformsShader(outlineKind)}
${outlineKind === 'none' ? '' : getRegionOutlineFunctionsShader(outlineKind)}

void main() {
  float diffuse = max(dot(normalize(vNormal), lightDirection), 0.0);
  vec3 color = rawStateOutput ? vColor : vColor * (0.48 + 0.52 * diffuse);
  ${outlineKind === 'none' ? '' : `vec4 outline = regionOutlineForUv(vGridUv);
  color = mix(color, outline.rgb, outline.a);`}
  outputColor = vec4(color, 1.0);
}
`;
}

export const landscapeGroundVertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const landscapeGroundFragmentShader = /* glsl */ `
uniform vec3 backgroundColor;
void main() {
  gl_FragColor = vec4(backgroundColor, 1.0);
}
`;

export function createLandscapeGroundFragmentShader(outlineKind: RuleSplitSelectorShaderKind) {
  return /* glsl */ `
varying vec2 vUv;
uniform vec3 backgroundColor;
${getRegionOutlineUniformsShader(outlineKind)}
${getRegionOutlineFunctionsShader(outlineKind)}
void main() {
  vec4 outline = regionOutlineForUv(vUv);
  gl_FragColor = vec4(mix(backgroundColor, outline.rgb, outline.a), 1.0);
}
`;
}
