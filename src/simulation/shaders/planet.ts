import {
  PLANET_ATMOSPHERE_COORDINATE_SIZE,
  PLANET_ATMOSPHERE_OUTER_RADIUS,
} from '../../constants/scene';
import {
  getRegionOutlineFunctionsShader,
  getRegionOutlineUniformsShader,
} from './regionOutline';
import type { RuleSplitSelectorShaderKind } from './ruleSplitSelector';
import { surfaceColorSpaceShader } from './surfaceColor';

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

export const planetMoodFragmentShader = /* glsl */ `
uniform sampler2D planetTexture;
varying vec2 vUv;

void main() {
  gl_FragColor = vec4(texture2D(planetTexture, vUv).rgb, 1.0);
}
`;

export const planetAtmosphereVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  // Keep the halo's coordinates independent of its padded drawing bounds.
  vUv = position.xy / ${PLANET_ATMOSPHERE_COORDINATE_SIZE.toFixed(2)} + vec2(0.5);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const atmosphereFragmentShader = /* glsl */ `
uniform sampler2D moodTexture;
uniform int atmosphereMode;
varying vec2 vUv;
${surfaceColorSpaceShader}

void main() {
  float radius = distance(vUv, vec2(0.5));
  if (atmosphereMode == 0 || radius >= ${PLANET_ATMOSPHERE_OUTER_RADIUS.toFixed(2)}) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 moodUv = mix(vec2(0.5), vUv, 0.68);
  // The mood map stores coverage-premultiplied linear RGB for clean interpolation.
  vec4 mood = texture2D(moodTexture, moodUv);
  vec3 atmosphereColor = mood.a > 0.0
    ? surfaceLinearToSrgb(clamp(mood.rgb / mood.a, 0.0, 1.0)) : vec3(0.0);
  float outerFade = 1.0 - smoothstep(0.31, ${PLANET_ATMOSPHERE_OUTER_RADIUS.toFixed(2)}, radius);
  float glow = 0.0;

  if (atmosphereMode == 1) {
    float bodyFade = smoothstep(0.2, 0.34, radius);
    glow = bodyFade * outerFade;
  } else if (atmosphereMode == 2) {
    float surfaceHaze = 0.16 * (1.0 - smoothstep(0.0, 0.46, radius));
    float limbThickness = smoothstep(0.08, 0.42, radius);
    glow = (surfaceHaze + limbThickness * 0.84) * outerFade;
  } else {
    glow = outerFade;
  }

  // A squared envelope concentrates the halo near the planet while keeping color independent.
  float opacity = glow * glow * 0.78 * mood.a;
  gl_FragColor = vec4(atmosphereColor, opacity);
}
`;

export function createPlanetMoodAverageFragmentShader(gridSize: number, sampleCount: number) {
  return /* glsl */ `
uniform sampler2D visibleTexture;
varying vec2 vUv;
${surfaceColorSpaceShader}

void main() {
  vec2 tileOrigin = floor(vUv * float(${gridSize})) / float(${gridSize});
  vec2 tileSize = vec2(1.0 / float(${gridSize}));
  vec3 color = vec3(0.0);
  float coverage = 0.0;

  for (int y = 0; y < ${sampleCount}; y += 1) {
    for (int x = 0; x < ${sampleCount}; x += 1) {
      vec2 sampleOffset =
        (vec2(float(x), float(y)) + 0.5) / float(${sampleCount});
      vec4 sampleColor = texture2D(visibleTexture, tileOrigin + sampleOffset * tileSize);
      if (sampleColor.a > 0.0) {
        vec3 cellColor = clamp(sampleColor.rgb / sampleColor.a, 0.0, 1.0);
        color += surfaceSrgbToLinear(cellColor) * sampleColor.a;
      }
      coverage += sampleColor.a;
    }
  }

  color /= float(${sampleCount * sampleCount});
  coverage /= float(${sampleCount * sampleCount});
  gl_FragColor = vec4(color, coverage);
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
