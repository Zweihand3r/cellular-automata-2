export const conwayFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform vec2 gridSize;
uniform bool wrapGrid;
uniform float birthMask[9];
uniform float survivalMask[9];
uniform float ageStep;
uniform bool ageLoop;
uniform float decayStep;
uniform bool decayLoop;
uniform bool deathLineagesEnabled;
varying vec2 vUv;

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

float cellAt(vec2 offset) {
  return step(0.5, sampleCell(offset).r);
}

float enabledFor(float neighbors, float mask[9]) {
  return
    (1.0 - step(0.5, abs(neighbors - 0.0))) * mask[0] +
    (1.0 - step(0.5, abs(neighbors - 1.0))) * mask[1] +
    (1.0 - step(0.5, abs(neighbors - 2.0))) * mask[2] +
    (1.0 - step(0.5, abs(neighbors - 3.0))) * mask[3] +
    (1.0 - step(0.5, abs(neighbors - 4.0))) * mask[4] +
    (1.0 - step(0.5, abs(neighbors - 5.0))) * mask[5] +
    (1.0 - step(0.5, abs(neighbors - 6.0))) * mask[6] +
    (1.0 - step(0.5, abs(neighbors - 7.0))) * mask[7] +
    (1.0 - step(0.5, abs(neighbors - 8.0))) * mask[8];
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
  vec4 neighborA = sampleCell(vec2(-1.0, -1.0));
  vec4 neighborB = sampleCell(vec2( 0.0, -1.0));
  vec4 neighborC = sampleCell(vec2( 1.0, -1.0));
  vec4 neighborD = sampleCell(vec2(-1.0,  0.0));
  vec4 neighborE = sampleCell(vec2( 1.0,  0.0));
  vec4 neighborF = sampleCell(vec2(-1.0,  1.0));
  vec4 neighborG = sampleCell(vec2( 0.0,  1.0));
  vec4 neighborH = sampleCell(vec2( 1.0,  1.0));
  float aliveA = step(0.5, neighborA.r);
  float aliveB = step(0.5, neighborB.r);
  float aliveC = step(0.5, neighborC.r);
  float aliveD = step(0.5, neighborD.r);
  float aliveE = step(0.5, neighborE.r);
  float aliveF = step(0.5, neighborF.r);
  float aliveG = step(0.5, neighborG.r);
  float aliveH = step(0.5, neighborH.r);
  float neighbors = aliveA + aliveB + aliveC + aliveD + aliveE + aliveF + aliveG + aliveH;
  vec4 previousCell = texture2D(stateTexture, vUv);
  float alive = step(0.5, previousCell.r);
  float previousPhase = unpackPhase(previousCell.gb);
  float survives = alive * enabledFor(neighbors, survivalMask);
  float born = (1.0 - alive) * enabledFor(neighbors, birthMask);
  float nextState = max(survives, born);
  float aged = survives * (previousPhase + ageStep) + born * ageStep;
  float nextAge = ageLoop ? fract(aged) : min(aged, 1.0);
  float justDied = alive * (1.0 - nextState);
  float alreadyDecaying = (1.0 - alive) * step(0.0001, previousPhase);
  float decayed = justDied * decayStep + alreadyDecaying * (previousPhase + decayStep);
  float nextDecay = decayLoop ? fract(decayed) : min(decayed, 1.0);
  float nextPhase = nextState * nextAge + (1.0 - nextState) * nextDecay;
  vec2 packedPhase = packPhase(nextPhase);
  float targetRank = floor(hashCell(floor(vUv * gridSize)) * max(neighbors, 1.0));
  float seenCount = 0.0;
  float inheritedLineage = 0.0;

  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighborA.a,
    aliveA,
    targetRank,
    seenCount
  );
  seenCount += aliveA;
  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighborB.a,
    aliveB,
    targetRank,
    seenCount
  );
  seenCount += aliveB;
  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighborC.a,
    aliveC,
    targetRank,
    seenCount
  );
  seenCount += aliveC;
  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighborD.a,
    aliveD,
    targetRank,
    seenCount
  );
  seenCount += aliveD;
  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighborE.a,
    aliveE,
    targetRank,
    seenCount
  );
  seenCount += aliveE;
  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighborF.a,
    aliveF,
    targetRank,
    seenCount
  );
  seenCount += aliveF;
  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighborG.a,
    aliveG,
    targetRank,
    seenCount
  );
  seenCount += aliveG;
  inheritedLineage = selectLineageCandidate(
    inheritedLineage,
    neighborH.a,
    aliveH,
    targetRank,
    seenCount
  );
  float previousLineage = sanitizeLineage(previousCell.a);
  float liveLineage = survives * previousLineage + born * inheritedLineage;
  float deathLineage = deathLineagesEnabled ? previousLineage : 0.0;
  float hasDecay = (1.0 - nextState) * step(0.0001, nextPhase);
  float nextLineage = nextState * liveLineage + hasDecay * deathLineage;

  gl_FragColor = vec4(nextState, packedPhase, nextLineage);
}
`;
