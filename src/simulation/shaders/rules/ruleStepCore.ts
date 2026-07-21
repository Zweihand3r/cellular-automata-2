import { cellStateShader } from '../../cellState';

export type RuleStepNeighbor = {
  id: string;
  offset: string;
};

export function createRuleStepFragmentShader(
  neighbors: RuleStepNeighbor[],
  maxNeighborCount: number,
) {
  const maskSize = maxNeighborCount + 1;

  return /* glsl */ `
uniform sampler2D stateTexture;
uniform vec2 gridSize;
uniform bool wrapGrid;
uniform float birthMask[${maskSize}];
uniform float survivalMask[${maskSize}];
uniform float ageStep;
uniform bool ageLoop;
uniform float decayStep;
uniform bool decayLoop;
uniform bool deathLineagesEnabled;
uniform float selectedLineageId;
varying vec2 vUv;

${cellStateShader}

const float PHASE_SCALE = 65535.0;
const float BYTE_SCALE = 255.0;
const float MAX_LINEAGE_ID = 7.0;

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

vec4 sampleCell(vec2 offset) {
  vec2 sampleUv = vUv + offset / gridSize;

  if (wrapGrid) {
    sampleUv = fract(sampleUv);
  } else if (
    sampleUv.x < 0.0 ||
    sampleUv.y < 0.0 ||
    sampleUv.x >= 1.0 ||
    sampleUv.y >= 1.0
  ) {
    return vec4(0.0);
  }

  return texture2D(stateTexture, sampleUv);
}

float enabledFor(float neighbors, float mask[${maskSize}]) {
  return
${createEnabledForTerms(maxNeighborCount)}
}

float sanitizeLineage(float lineage) {
  float lineageId = floor(lineage * BYTE_SCALE + 0.5);
  float isValid = step(0.0, lineageId) * step(lineageId, MAX_LINEAGE_ID);

  return isValid > 0.5 ? lineageId / BYTE_SCALE : 0.0;
}

float hashCell(vec2 cell) {
  return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453123);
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

  return mix(currentLineage, sanitizeLineage(candidateLineage), isSelected);
}

void main() {
${createNeighborSampleBlock(neighbors)}
  float neighbors = ${createNeighborSumExpression(neighbors)};
  vec4 previousCell = texture2D(stateTexture, vUv);
  float alive = isAliveCellState(previousCell.r);
  float decaying = isDecayingCellState(previousCell.r);
  float previousPhase = unpackPhase(previousCell.gb);
  float survives = alive * enabledFor(neighbors, survivalMask);
  float born = isRuleDeadCellState(previousCell.r) * enabledFor(neighbors, birthMask);
  float nextState = max(survives, born);
  float aged = survives * (previousPhase + ageStep) + born * ageStep;
  float nextAge = ageLoop ? fract(aged) : min(aged, 1.0);
  float justDied = alive * (1.0 - nextState);
  float continuesDecay = decaying * (1.0 - nextState);
  float hasDecay = max(justDied, continuesDecay);
  float decayed = justDied * decayStep + continuesDecay * (previousPhase + decayStep);
  float nextDecay = decayLoop ? fract(decayed) : min(decayed, 1.0);
  float nextPhase = nextState * nextAge + hasDecay * nextDecay;
  vec2 packedPhase = packPhase(nextPhase);
  float targetRank = floor(hashCell(floor(vUv * gridSize)) * max(neighbors, 1.0));
  float seenCount = 0.0;
  float inheritedLineage = sanitizeLineage(selectedLineageId / BYTE_SCALE);

${createLineageSelectionBlock(neighbors)}
  float previousLineage = sanitizeLineage(previousCell.a);
  float liveLineage = survives * previousLineage + born * inheritedLineage;
  float deathLineage = deathLineagesEnabled ? previousLineage : 0.0;
  float nextLineage = nextState * liveLineage + hasDecay * deathLineage;
  float nextCellState =
    nextState * CELL_STATE_ALIVE +
    hasDecay * CELL_STATE_DECAYING;

  gl_FragColor = vec4(nextCellState, packedPhase, nextLineage);
}
`;
}

function createNeighborSampleBlock(neighbors: RuleStepNeighbor[]) {
  return neighbors
    .map(
      (neighbor) => `  vec4 neighbor${neighbor.id} = sampleCell(${neighbor.offset});
  float alive${neighbor.id} = isAliveCellState(neighbor${neighbor.id}.r);`,
    )
    .join('\n');
}

function createEnabledForTerms(maxNeighborCount: number) {
  return Array.from(
    { length: maxNeighborCount + 1 },
    (_, count) =>
      `    (1.0 - step(0.5, abs(neighbors - ${count}.0))) * mask[${count}]`,
  ).join(' +\n') + ';';
}

function createNeighborSumExpression(neighbors: RuleStepNeighbor[]) {
  return neighbors.map((neighbor) => `alive${neighbor.id}`).join(' + ');
}

function createLineageSelectionBlock(neighbors: RuleStepNeighbor[]) {
  return neighbors
    .map(
      (neighbor) => `  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighbor${neighbor.id}.a,
    alive${neighbor.id},
    targetRank,
    seenCount
  );
  seenCount += alive${neighbor.id};`,
    )
    .join('\n');
}
