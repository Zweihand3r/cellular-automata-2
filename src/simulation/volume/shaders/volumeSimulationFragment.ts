import { MAX_LINEAGES } from '../../../constants/lineages';
import type { VolumeNeighborhoodId } from '../../../state/volume/volumeTypes';
import { cellPhaseShader } from '../../cellPhase';
import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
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
uniform int stateCount;
uniform float birthMask[27];
uniform float survivalMask[27];
uniform bool ageLoop;
uniform float ageStep;
uniform bool trailLoop;
uniform float trailStep;
uniform bool trailAfterRefractory;
${lineageShader.uniforms}

out vec4 outputColor;

const float BYTE_SCALE = 255.0;
const int ALIVE_STATE = ${CELL_STATE_ALIVE_BYTE};

${volumeWorldDomainShader}
${cellPhaseShader}

// Neighbours lie one cell away and volumes are wider, so one period wraps.
int wrapAxis(int value, int size) {
  return value < 0 ? value + size : (value >= size ? value - size : value);
}

ivec2 atlasTileOrigin(int z) {
  return ivec2(z % atlasTiles.x, z / atlasTiles.x) * volumeSize.xy;
}

// Each neighbour slice resolves its atlas tile once (see main), so samples
// only offset within it. Wrapped slices arrive already wrapped in z.
vec4 sampleNeighbor(ivec3 position, ivec2 tileOrigin, bool wrapCube) {
  if (wrapCube) {
    position.xy = ivec2(
      wrapAxis(position.x, volumeSize.x),
      wrapAxis(position.y, volumeSize.y)
    );
  } else if (
    any(lessThan(position, ivec3(0))) ||
    any(greaterThanEqual(position, volumeSize)) ||
    !isCellInVolumeWorld(position, volumeSize, worldShape)
  ) {
    return vec4(0.0);
  }

  return texelFetch(stateTexture, tileOrigin + position.xy, 0);
}

int decodeStateByte(float encodedState) {
  return int(floor(encodedState * BYTE_SCALE + 0.5));
}

float isExactState(int state, int expectedState) {
  return 1.0 - step(0.5, abs(float(state - expectedState)));
}

${lineageShader.helpers}

float advanceTrailPhase(float phase) {
  float advanced = phase + trailStep;

  return trailLoop ? fract(advanced) : min(advanced, 1.0);
}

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
  int previousState = decodeStateByte(previousCell.r);
  int maximumRefractoryState = max(stateCount - 2, 0);
  float previousPhaseCode = unpackCellPhaseCode(previousCell.gb);
  float previousPhase = unpackCellPhase(previousPhaseCode);

  if (previousState > 0 && previousState < ALIVE_STATE) {
    int nextRefractoryState = max(
      min(previousState, maximumRefractoryState) - 1,
      0
    );
    bool remainsWaiting =
      trailAfterRefractory && nextRefractoryState > 0;
    float nextTrail = remainsWaiting
      ? previousPhase
      : advanceTrailPhase(previousPhase);

    outputColor = vec4(
      float(nextRefractoryState) / BYTE_SCALE,
      packTrailCellPhase(nextTrail),
      previousCell.a
    );
    return;
  }

  float wasAlive = isExactState(previousState, ALIVE_STATE);
  float wasEmpty = isExactState(previousState, 0);
  float wasRuleDead = 1.0 - wasAlive;
  float wasTrailing =
    wasRuleDead * isTrailCellPhase(previousPhaseCode);
  bool wrapCube = wrapVolume && worldShape == VOLUME_WORLD_SHAPE_CUBE;
  int belowZ = wrapCube ? wrapAxis(z - 1, volumeSize.z) : z - 1;
  int aboveZ = wrapCube ? wrapAxis(z + 1, volumeSize.z) : z + 1;
  // Slices outside an unwrapped volume are never fetched; clamping only keeps
  // their tile arithmetic in range.
  ivec2 belowTile = atlasTileOrigin(max(belowZ, 0));
  ivec2 centerTile = tile * volumeSize.xy;
  ivec2 aboveTile = atlasTileOrigin(min(aboveZ, volumeSize.z - 1));

${createNeighborSamplingBlock(offsets)}
  float neighbors = ${createNeighborSum(offsets.length)};
  int neighborCount = int(floor(neighbors + 0.5));
  float survives = wasAlive * survivalMask[neighborCount];
  float born = wasEmpty * birthMask[neighborCount];
  float nextAlive = max(survives, born);
  float justDied = wasAlive * (1.0 - survives);
  int nextRefractoryState =
    int(justDied) * maximumRefractoryState;
  float aged = survives * (previousPhase + ageStep) + born * ageStep;
  float nextAge = ageLoop ? fract(aged) : min(aged, 1.0);
  float continuesTrail = wasTrailing * (1.0 - nextAlive);
  float hasTrail = max(justDied, continuesTrail);
  float nextTrail = 0.0;

  if (justDied > 0.5) {
    bool waitsForRefractoryRelease =
      trailAfterRefractory && nextRefractoryState > 0;
    nextTrail = waitsForRefractoryRelease
      ? 0.0
      : advanceTrailPhase(0.0);
  } else if (continuesTrail > 0.5) {
    nextTrail = advanceTrailPhase(previousPhase);
  }

  vec2 packedPhase =
    nextAlive * packAgeCellPhase(nextAge) +
    hasTrail * packTrailCellPhase(nextTrail);
${lineageShader.transition}

  outputColor = vec4(
    nextAlive + float(nextRefractoryState) / BYTE_SCALE,
    packedPhase,
    nextLineage
  );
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

const NEIGHBOR_SLICES = {
  [-1]: { z: 'belowZ', tile: 'belowTile' },
  0: { z: 'z', tile: 'centerTile' },
  1: { z: 'aboveZ', tile: 'aboveTile' },
} as const;

function createNeighborSamplingBlock(
  offsets: readonly VolumeNeighborOffset[],
) {
  return offsets.map(
    ([x, y, z], index) => `  vec4 neighbor${index} = sampleNeighbor(
    ivec3(${offsetAxis('cell.x', x)}, ${offsetAxis('cell.y', y)}, ${NEIGHBOR_SLICES[z as -1 | 0 | 1].z}),
    ${NEIGHBOR_SLICES[z as -1 | 0 | 1].tile},
    wrapCube
  );
  float aliveNeighbor${index} = isExactState(
    decodeStateByte(neighbor${index}.r),
    ALIVE_STATE
  );`,
  ).join('\n');
}

function offsetAxis(axis: string, offset: number) {
  if (offset === 0) return axis;
  return offset > 0 ? `${axis} + ${offset}` : `${axis} - ${-offset}`;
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
  float previousLineage = sanitizeLineage(previousCell.a);
  float liveLineage =
    survives * previousLineage +
    born * inheritedLineage;
  float nextLineage =
    nextAlive * liveLineage +
    hasTrail * previousLineage;`;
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
