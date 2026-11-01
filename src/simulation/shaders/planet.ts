import {
  getRegionOutlineFunctionsShader,
  getRegionOutlineUniformsShader,
} from './regionOutline';
import type { RuleSplitSelectorShaderKind } from './ruleSplitSelector';

const planetRegionFragmentShaderCache = new Map<RuleSplitSelectorShaderKind, string>();

export const planetTextureVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const planetTextureFragmentShader = /* glsl */ `
uniform sampler2D planetTexture;
varying vec2 vUv;

void main() {
  gl_FragColor = texture2D(planetTexture, vUv);
}
`;

export const atmosphereFragmentShader = /* glsl */ `
uniform sampler2D moodTexture;
uniform int atmosphereMode;
varying vec2 vUv;

void main() {
  if (atmosphereMode == 0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float radius = distance(vUv, vec2(0.5));
  vec2 moodUv = mix(vec2(0.5), vUv, 0.68);
  vec3 atmosphereColor = texture2D(moodTexture, moodUv).rgb;
  float outerFade = 1.0 - smoothstep(0.31, 0.59, radius);
  float glow = 0.0;

  if (atmosphereMode == 1) {
    float bodyFade = smoothstep(0.2, 0.34, radius);
    glow = bodyFade * outerFade;
  } else if (atmosphereMode == 2) {
    float surfaceHaze = 0.16 * (1.0 - smoothstep(0.0, 0.46, radius));
    float limbThickness = smoothstep(0.08, 0.42, radius);
    glow = (surfaceHaze + limbThickness * 0.84) * outerFade;
  } else {
    float bulb = 1.0 - smoothstep(0.31, 0.59, radius);
    glow = bulb;
  }

  gl_FragColor = vec4(atmosphereColor * glow, glow * 0.78);
}
`;

export function createPlanetMoodAverageFragmentShader(gridSize: number, sampleCount: number) {
  return /* glsl */ `
uniform sampler2D visibleTexture;
varying vec2 vUv;

void main() {
  vec2 tileOrigin = floor(vUv * float(${gridSize})) / float(${gridSize});
  vec2 tileSize = vec2(1.0 / float(${gridSize}));
  vec3 color = vec3(0.0);

  for (int y = 0; y < ${sampleCount}; y += 1) {
    for (int x = 0; x < ${sampleCount}; x += 1) {
      vec2 sampleOffset =
        (vec2(float(x), float(y)) + 0.5) / float(${sampleCount});
      color += texture2D(visibleTexture, tileOrigin + sampleOffset * tileSize).rgb;
    }
  }

  color /= float(${sampleCount * sampleCount});
  gl_FragColor = vec4(color, 1.0);
}
`;
}

export function getPlanetRegionFragmentShader(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  const cachedShader = planetRegionFragmentShaderCache.get(selectorKind);

  if (cachedShader) {
    return cachedShader;
  }

  const shader = /* glsl */ `
uniform sampler2D planetTexture;
${getRegionOutlineUniformsShader(selectorKind)}

varying vec2 vUv;

${getRegionOutlineFunctionsShader(selectorKind)}

void main() {
  vec4 source = texture2D(planetTexture, vUv);
  vec4 outline = regionOutlineForUv(vUv);

  gl_FragColor = vec4(
    mix(source.rgb, outline.rgb, outline.a),
    source.a
  );
}
`;

  planetRegionFragmentShaderCache.set(selectorKind, shader);

  return shader;
}
