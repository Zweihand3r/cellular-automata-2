import { MAX_LINEAGES } from '../../../constants/lineages';
import type { VolumeNeighborhoodId } from '../../../state/volume/volumeTypes';
import type { LineageRuleStrategy } from '../../lineageEncoding';
import { volumeWorldDomainShader } from './volumeWorldDomainShader';

type VolumeNeighborOffset = readonly [number, number, number];

const MOORE_26_OFFSETS = createMoore26Offsets();
const VON_NEUMANN_6_OFFSETS: readonly VolumeNeighborOffset[] = [
  [-1, 0, 0],
  [1, 0, 0],
  [0, -1, 0],
  [0, 1, 0],
  [0, 0, -1],
  [0, 0, 1],
];

export function createVolumeSimulationFragmentShader(
  neighborhoodId: VolumeNeighborhoodId,
  lineageRuleStrategy: LineageRuleStrategy,
) {
  const offsets = neighborhoodId === 'von-neumann-6'
    ? VON_NEUMANN_6_OFFSETS
    : MOORE_26_OFFSETS;
  const lineageShader = createVolumeLineageShader(
    lineageRuleStrategy,
    offsets.length,
  );

  return /* glsl */ `
precision highp float;
precision highp int;

uniform sampler2D stateTexture;
uniform ivec3 volumeSize;
uniform ivec2 atlasTiles;
uniform bool wrapVolume;
uniform int worldShape;
uniform float birthMask[27];
uniform float survivalMask[27];
uniform bool ageLoop;
uniform float ageStep;
${lineageShader.uniforms}

out vec4 outputColor;

const float BYTE_SCALE = 255.0;
const float PHASE_SCALE = 65535.0;

${volumeWorldDomainShader}

ivec2 atlasTexelFor(ivec3 cell) {
  ivec2 tile = ivec2(
    cell.z % atlasTiles.x,
    cell.z / atlasTiles.x
  );

  return tile * volumeSize.xy + cell.xy;
}

vec4 sampleCell(ivec3 cell) {
  ivec3 samplePosition = cell;
  vec4 sampledState = vec4(0.0);

  if (
    wrapVolume &&
    worldShape == VOLUME_WORLD_SHAPE_CUBE
  ) {
    samplePosition = ivec3(
      (samplePosition.x % volumeSize.x + volumeSize.x) % volumeSize.x,
      (samplePosition.y % volumeSize.y + volumeSize.y) % volumeSize.y,
      (samplePosition.z % volumeSize.z + volumeSize.z) % volumeSize.z
    );
    sampledState = texelFetch(
      stateTexture,
      atlasTexelFor(samplePosition),
      0
    );
  } else if (
    all(greaterThanEqual(samplePosition, ivec3(0))) &&
    all(lessThan(samplePosition, volumeSize)) &&
    isCellInVolumeWorld(samplePosition, volumeSize, worldShape)
  ) {
    sampledState = texelFetch(
      stateTexture,
      atlasTexelFor(samplePosition),
      0
    );
  }

  return sampledState;
}

float unpackPhase(vec2 packed) {
  vec2 bytes = floor(packed * BYTE_SCALE + 0.5);

  return (bytes.x * 256.0 + bytes.y) / PHASE_SCALE;
}

vec2 packPhase(float phase) {
  float encoded = floor(clamp(phase, 0.0, 1.0) * PHASE_SCALE + 0.5);
  float high = floor(encoded / 256.0);
  float low = encoded - high * 256.0;

  return vec2(high, low) / BYTE_SCALE;
}

${lineageShader.helpers}

void main() {
  ivec2 atlasTexel = ivec2(gl_FragCoord.xy);
  ivec2 tile = atlasTexel / volumeSize.xy;
  ivec2 cellXY = atlasTexel - tile * volumeSize.xy;
  int z = tile.y * atlasTiles.x + tile.x;

  if (z >= volumeSize.z) {
    outputColor = vec4(0.0);
    return;
  }

  ivec3 cell = ivec3(cellXY, z);

  if (!isCellInVolumeWorld(cell, volumeSize, worldShape)) {
    outputColor = vec4(0.0);
    return;
  }

  vec4 previousCell = texelFetch(stateTexture, atlasTexel, 0);
  float wasAlive = step(0.5, previousCell.r);
${createNeighborSamplingBlock(offsets)}
  float neighbors = ${createNeighborSum(offsets.length)};
  int neighborCount = int(floor(neighbors + 0.5));
  float survives = wasAlive * survivalMask[neighborCount];
  float born = (1.0 - wasAlive) * birthMask[neighborCount];
  float nextAlive = max(survives, born);

  if (nextAlive < 0.5) {
    outputColor = vec4(0.0);
    return;
  }

  float previousAge = unpackPhase(previousCell.gb);
  float aged = previousAge + ageStep;
  float nextAge =
    survives * (ageLoop ? fract(aged) : min(aged, 1.0)) +
    born * ageStep;
${lineageShader.transition}

  outputColor = vec4(1.0, packPhase(nextAge), nextLineage);
}
`;
}

function createMoore26Offsets() {
  const offsets: VolumeNeighborOffset[] = [];

  for (let z = -1; z <= 1; z += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let x = -1; x <= 1; x += 1) {
        if (x === 0 && y === 0 && z === 0) {
          continue;
        }

        offsets.push([x, y, z]);
      }
    }
  }

  return offsets;
}

function createNeighborSamplingBlock(
  offsets: readonly VolumeNeighborOffset[],
) {
  return offsets.map(
    ([x, y, z], index) => `  vec4 neighbor${index} = sampleCell(
    cell + ivec3(${x}, ${y}, ${z})
  );
  float aliveNeighbor${index} = step(0.5, neighbor${index}.r);`,
  ).join('\n');
}

function createNeighborSum(neighborCount: number) {
  return Array.from(
    { length: neighborCount },
    (_, index) => `aliveNeighbor${index}`,
  ).join(' +\n    ');
}

function createVolumeLineageShader(
  lineageRuleStrategy: LineageRuleStrategy,
  neighborCount: number,
) {
  if (lineageRuleStrategy === 'none') {
    return {
      helpers: '',
      transition: '  float nextLineage = 0.0;',
      uniforms: '',
    };
  }

  return {
    helpers: createLineageHelpers(),
    transition: createLineageTransition(neighborCount),
    uniforms: 'uniform float selectedLineageId;',
  };
}

function createLineageHelpers() {
  return /* glsl */ `
float sanitizeLineage(float lineage) {
  float lineageId = floor(lineage * BYTE_SCALE + 0.5);
  float isValid =
    step(0.0, lineageId) *
    step(lineageId, ${MAX_LINEAGES - 1}.0);

  return lineageId / BYTE_SCALE * isValid;
}

float hashCell(vec3 cell) {
  return fract(
    sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453123
  );
}

float selectLineageCandidate(
  float currentLineage,
  float candidateLineage,
  float candidateAlive,
  float targetRank,
  float seenCount
) {
  float isSelected =
    candidateAlive *
    (1.0 - step(0.5, abs(seenCount - targetRank)));

  return mix(
    currentLineage,
    sanitizeLineage(candidateLineage),
    isSelected
  );
}
`;
}

function createLineageTransition(neighborCount: number) {
  return /* glsl */ `  float targetRank = floor(
    hashCell(vec3(cell)) * max(neighbors, 1.0)
  );
  float seenCount = 0.0;
  float inheritedLineage = sanitizeLineage(
    selectedLineageId / BYTE_SCALE
  );

${createLineageSelectionBlock(neighborCount)}
  float nextLineage =
    survives * sanitizeLineage(previousCell.a) +
    born * inheritedLineage;`;
}

function createLineageSelectionBlock(neighborCount: number) {
  return Array.from(
    { length: neighborCount },
    (_, index) => `  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighbor${index}.a,
    aliveNeighbor${index},
    targetRank,
    seenCount
  );
  seenCount += aliveNeighbor${index};`,
  ).join('\n');
}
