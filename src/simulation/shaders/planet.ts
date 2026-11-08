import { PLANET_ATMOSPHERE_MAX_OPACITY, SCENE_DAY_AMBIENT } from '../../constants/scene';
import { SURFACE_GROUND_COLOR_BLEND_HEIGHT } from '../../constants/surface';
import {
  getRegionOutlineFunctionsShader,
  getRegionOutlineUniformsShader,
} from './regionOutline';
import type { RuleSplitSelectorShaderKind } from './ruleSplitSelector';
import { sceneNightShader } from './sceneLighting';
import { surfaceColorSpaceShader } from './surfaceColor';
import { surfaceHeightPackingShader } from './surfaceHeight';

const planetRegionFragmentShaderCache = new Map<RuleSplitSelectorShaderKind, string>();
// Near-side air is sampled on its own so its estimate stays stable while the
// far side blends in; far samples only run within that thin blend band.
const ATMOSPHERE_NEAR_SAMPLES = 12;
const ATMOSPHERE_FAR_SAMPLES = 8;

function createAtmosphereSegmentShader(name: string, samples: number) {
  return /* glsl */ `
float ${name}(vec3 origin, vec3 direction, float segmentStart, float segmentEnd, float groundRadius) {
  float stepLength = (segmentEnd - segmentStart) / ${samples}.0;
  float depth = 0.0;
  for (int i = 0; i < ${samples}; i += 1) {
    vec3 point = origin + direction * (segmentStart + (float(i) + 0.5) * stepLength);
    depth += exp(-max(length(point) - groundRadius, 0.0) / atmosphereScaleHeight);
  }
  return depth * stepLength;
}
`;
}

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

export type PlanetMoodSourceKind = 'plain' | 'columns' | 'landscape' | 'landscape-blended';

// Linear color of one grid cell as each surface kind shows it; raised kinds use Clay when it is on.
const planetMoodCellColors: Record<PlanetMoodSourceKind, string> = {
  plain: 'surfaceSrgbToLinear(texelFetch(colorTexture, cell, 0).rgb)',
  // Cityscape shows Background on zero-height ground caps.
  columns: `surfaceSrgbToLinear(unpackSurfaceHeight(heightTexel.rg) > 0.00001
    ? texelFetch(colorTexture, cell, 0).rgb : backgroundColor)`,
  landscape: 'surfaceSrgbToLinear(texelFetch(colorTexture, cell, 0).rgb)',
  // Blended Landscape matches its surface at cell centers: the cell's blended color where it
  // has color weight, faded into Background over low ground.
  'landscape-blended': `mix(
      surfaceSrgbToLinear(backgroundColor),
      surfaceSrgbToLinear(unpackSurfaceHeight(heightTexel.ba) > 0.0
        ? texelFetch(blendedColorTexture, cell, 0).rgb : backgroundColor),
      smoothstep(0.0, ${SURFACE_GROUND_COLOR_BLEND_HEIGHT.toFixed(1)}, unpackSurfaceHeight(heightTexel.rg)))`,
};

/**
 * Reduces the grid into the atmosphere's mood source. Each texel area-averages every grid
 * cell it covers, so fine patterns cannot alias however the grid and source sizes relate.
 * RGB is average linear color and alpha the average decoded terrain height as a share of
 * the tallest possible terrain. Heights are decoded before averaging, never filtered packed.
 */
export function createPlanetMoodSourceFragmentShader(kind: PlanetMoodSourceKind) {
  const raised = kind !== 'plain';
  const cellColor = raised
    ? `(clay ? surfaceSrgbToLinear(sceneClayColor) : ${planetMoodCellColors[kind]})`
    : planetMoodCellColors[kind];
  return /* glsl */ `
uniform sampler2D colorTexture;
uniform vec2 gridSize;
uniform vec2 sourceSize;
${raised ? `uniform highp sampler2D heightTexture;
uniform float heightScale;
uniform float terrainHeightRange;
uniform vec3 backgroundColor;
uniform bool rawStateOutput;
uniform bool sceneClayEnabled;
uniform vec3 sceneClayColor;` : ''}
${kind === 'landscape-blended' ? 'uniform sampler2D blendedColorTexture;' : ''}
${surfaceColorSpaceShader}
${raised ? surfaceHeightPackingShader : ''}

void main() {
  // This texel covers the continuous cell interval [start, end) on each axis.
  vec2 texel = floor(gl_FragCoord.xy);
  vec2 start = texel * gridSize / sourceSize;
  vec2 end = (texel + 1.0) * gridSize / sourceSize;
  ivec2 first = ivec2(floor(start));
  ivec2 last = min(ivec2(ceil(end)) - 1, ivec2(gridSize) - 1);
  ${raised ? 'bool clay = !rawStateOutput && sceneClayEnabled;' : ''}
  vec3 color = vec3(0.0);
  float terrain = 0.0;
  float total = 0.0;
  for (int y = first.y; y <= last.y; y += 1) {
    float rowWeight = min(end.y, float(y + 1)) - max(start.y, float(y));
    for (int x = first.x; x <= last.x; x += 1) {
      float weight = rowWeight * (min(end.x, float(x + 1)) - max(start.x, float(x)));
      ivec2 cell = ivec2(x, y);
      ${raised ? `vec4 heightTexel = texelFetch(heightTexture, cell, 0);
      terrain += weight * unpackSurfaceHeight(heightTexel.rg);` : ''}
      color += weight * ${cellColor};
      total += weight;
    }
  }
  float terrainShare = ${raised
    ? 'terrainHeightRange > 0.0 ? clamp(terrain / total * heightScale / terrainHeightRange, 0.0, 1.0) : 0.0'
    : '0.0'};
  gl_FragColor = vec4(color / total, terrainShare);
}
`;
}

export const planetAtmosphereVertexShader = /* glsl */ `
varying vec3 vWorldPosition;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

// The atmosphere is a shell traced per pixel. It rests on the local average terrain
// height and takes its color from the grid-space mood map beneath the ray.
export const planetAtmosphereFragmentShader = /* glsl */ `
uniform sampler2D moodTexture;
uniform mat3 planetInverseRotation;
uniform float atmosphereShellRadius;
uniform float atmosphereTerrainRange;
uniform float atmosphereScaleHeight;
uniform float atmosphereDensity;
uniform bool atmosphereLit;
uniform vec3 lightDirection;
varying vec3 vWorldPosition;
${surfaceColorSpaceShader}
${sceneNightShader}
${createAtmosphereSegmentShader('nearAtmosphereDepth', ATMOSPHERE_NEAR_SAMPLES)}
${createAtmosphereSegmentShader('farAtmosphereDepth', ATMOSPHERE_FAR_SAMPLES)}

vec2 intersectSphere(vec3 origin, vec3 direction, float radius) {
  float halfB = dot(origin, direction);
  float discriminant = halfB * halfB - dot(origin, origin) + radius * radius;
  if (discriminant < 0.0) return vec2(1.0, -1.0);
  float root = sqrt(discriminant);
  return vec2(-halfB - root, -halfB + root);
}

// Inverse of planetDirection(): grid UV for a world direction from the planet center.
vec2 planetMoodUv(vec3 direction) {
  vec3 local = planetInverseRotation * direction;
  float longitude = atan(local.z, -local.x);
  float latitude = acos(clamp(local.y, -1.0, 1.0));
  return vec2(fract(longitude / ${(2 * Math.PI).toFixed(15)}), 1.0 - latitude / ${Math.PI.toFixed(15)});
}

vec3 lightAtmosphere(vec3 color, vec3 airNormal, vec3 viewDirection) {
  float sunCosine = dot(airNormal, lightDirection);
  // Air stays lit a little past the terminator and brightens when the sun is behind it.
  float sunlight = smoothstep(-0.2, 0.3, sunCosine);
  float backlight = pow(max(dot(viewDirection, lightDirection), 0.0), 12.0)
    * smoothstep(-0.25, 0.05, sunCosine);
  return sceneAmbientColor(color, sceneNightFactor(sunCosine))
    + color * (${(1 - SCENE_DAY_AMBIENT).toFixed(4)} * sunlight + 0.6 * backlight);
}

void main() {
  vec3 cameraForward = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
  vec3 viewDirection = isOrthographic ? cameraForward : normalize(vWorldPosition - cameraPosition);
  vec3 origin = isOrthographic
    ? vWorldPosition - viewDirection * dot(vWorldPosition - cameraPosition, viewDirection)
    : cameraPosition;
  vec2 shell = intersectSphere(origin, viewDirection, atmosphereShellRadius);
  float start = max(shell.x, 0.0);
  if (shell.y <= start) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Find the grid beneath the ray using the base sphere, then rest the air on that terrain.
  vec2 base = intersectSphere(origin, viewDirection, 1.0);
  float baseEnd = base.x <= base.y && base.y > 0.0 ? max(base.x, start) : shell.y;
  vec3 airNormal = normalize(origin + viewDirection * clamp(-dot(origin, viewDirection), start, baseEnd));
  // RGB is average linear color; alpha is average terrain height as a share of its range.
  vec4 mood = texture2D(moodTexture, planetMoodUv(airNormal));
  float groundRadius = 1.0 + mood.a * atmosphereTerrainRange;
  vec2 ground = intersectSphere(origin, viewDirection, groundRadius);
  bool hitsGround = ground.x <= ground.y && ground.y > 0.0;
  float groundEntry = hitsGround ? max(ground.x, 0.0) : shell.y;
  // Air beyond the ground shows through raised terrain's gaps, so it blends in across the
  // terrain band between the solid base sphere and the average terrain. On Plain that band
  // is empty and the step lands on the planet's own edge. The ground's interior never counts.
  float closestDistance = length(origin - viewDirection * dot(origin, viewDirection));
  float farWeight = hitsGround
    ? smoothstep(min(1.0, groundRadius - 0.001), groundRadius, closestDistance)
    : 1.0;
  float farStart = hitsGround ? max(ground.y, start) : shell.y;
  bool hasFarSide = farWeight > 0.0 && shell.y > farStart;
  if (groundEntry <= start && !hasFarSide) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float opticalDepth = groundEntry > start
    ? nearAtmosphereDepth(origin, viewDirection, start, groundEntry, groundRadius)
    : 0.0;
  if (hasFarSide) {
    opticalDepth += farWeight
      * farAtmosphereDepth(origin, viewDirection, farStart, shell.y, groundRadius);
  }
  opticalDepth *= atmosphereDensity;
  // Squaring the haze keeps the glow concentrated near the planet, like the original halo.
  float haze = 1.0 - exp(-opticalDepth);
  float opacity = haze * haze * ${PLANET_ATMOSPHERE_MAX_OPACITY.toFixed(4)};

  vec3 color = surfaceLinearToSrgb(clamp(mood.rgb, 0.0, 1.0));
  if (atmosphereLit) color = lightAtmosphere(color, airNormal, viewDirection);
  gl_FragColor = vec4(color, opacity);
}
`;

/**
 * Averages a footprint around each mood tile of the longitude/latitude mood source. The
 * source is already linear color with terrain height in alpha, so RGB and alpha average
 * directly. Footprints span `footprint` tiles so neighbours overlap into a smooth map. Rows
 * narrow toward the poles, so longitude spans widen there to cover at least a similar arc
 * of the sphere; spans follow each row's pole-side edge, so both polar rows average their
 * whole cap and meet in one color. Samples read mip levels as wide as their spacing, so
 * every source texel in the footprint contributes however wide the span grows.
 */
export function createPlanetMoodAverageFragmentShader(
  columns: number,
  rows: number,
  footprint: number,
  longitudeSamples: number,
  latitudeSamples: number,
  sourceWidth: number,
  sourceHeight: number,
) {
  const sampleCount = longitudeSamples * latitudeSamples;
  return /* glsl */ `
uniform sampler2D moodSourceTexture;
varying vec2 vUv;

void main() {
  vec2 tileSize = 1.0 / vec2(${columns}.0, ${rows}.0);
  vec2 tileCenter = (floor(vUv / tileSize) + 0.5) * tileSize;
  float poleDistance = min(1.0 - tileCenter.y, tileCenter.y) - 0.5 * tileSize.y;
  float ringWidth = sin(max(poleDistance, 0.0) * ${Math.PI.toFixed(15)});
  vec2 footprintSize = ${footprint.toFixed(1)} * tileSize;
  vec2 span = vec2(min(1.0, footprintSize.x / max(ringWidth, footprintSize.x)), footprintSize.y);
  vec2 spacing = span * vec2(${sourceWidth}.0, ${sourceHeight}.0)
    / vec2(${longitudeSamples}.0, ${latitudeSamples}.0);
  float level = log2(max(max(spacing.x, spacing.y), 1.0));
  vec4 total = vec4(0.0);

  for (int y = 0; y < ${latitudeSamples}; y += 1) {
    for (int x = 0; x < ${longitudeSamples}; x += 1) {
      vec2 sampleOffset = (vec2(float(x), float(y)) + 0.5)
        / vec2(${longitudeSamples}.0, ${latitudeSamples}.0) - 0.5;
      // The source repeats in longitude, so wide polar spans wrap across the seam.
      total += textureLod(moodSourceTexture, tileCenter + sampleOffset * span, level);
    }
  }

  gl_FragColor = total / ${sampleCount}.0;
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
