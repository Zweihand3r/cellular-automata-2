import type { TrailOnset } from '../constants/visualLayers';
import { clamp, clampInteger } from '../utilities/numberUtils';
import { getRefractoryStateCount } from './rules/ruleStateCount';

export const CELL_PHASE_PAYLOAD_MAX = 32767;
export const CELL_PHASE_TRAIL_OFFSET = 32768;

// The upper-half tag keeps looped trails explicit when its payload wraps to zero.
export function packAgePhase(phase: number): [number, number] {
  return packPhase(phase, 0);
}

export function packTrailPhase(phase: number): [number, number] {
  return packPhase(phase, CELL_PHASE_TRAIL_OFFSET);
}

function packPhase(phase: number, offset: number): [number, number] {
  const encoded = offset + Math.round(clamp(phase, 0, 1) * CELL_PHASE_PAYLOAD_MAX);
  const highByte = Math.floor(encoded / 256);
  const lowByte = encoded - highByte * 256;

  return [highByte, lowByte];
}

export function getRefractoryTrailPhase({
  stateCount,
  refractoryState,
  trailLength,
  trailLoop,
  trailOnset,
}: {
  stateCount: number;
  refractoryState: number;
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
}) {
  if (trailOnset === 'after-refractory') {
    return 0;
  }

  const refractoryStateCount = getRefractoryStateCount(stateCount);
  const safeRefractoryState = clampInteger(
    refractoryState,
    1,
    Math.max(1, refractoryStateCount),
  );
  const safeTrailLength = Math.max(1, Math.floor(trailLength));
  const elapsedSteps = refractoryStateCount - safeRefractoryState + 1;

  return trailLoop
    ? (elapsedSteps % safeTrailLength) / safeTrailLength
    : Math.min(elapsedSteps / safeTrailLength, 1);
}

export const cellPhaseShader = /* glsl */ `
const float CELL_PHASE_BYTE_BASE = 256.0;
const float CELL_PHASE_BYTE_SCALE = 255.0;
const float CELL_PHASE_PAYLOAD_SCALE = ${CELL_PHASE_PAYLOAD_MAX}.0;
const float CELL_PHASE_TRAIL_OFFSET = ${CELL_PHASE_TRAIL_OFFSET}.0;

float unpackCellPhaseCode(vec2 packedPhase) {
  vec2 bytes = floor(packedPhase * CELL_PHASE_BYTE_SCALE + 0.5);

  return bytes.x * CELL_PHASE_BYTE_BASE + bytes.y;
}

float isTrailCellPhase(float phaseCode) {
  return step(CELL_PHASE_TRAIL_OFFSET, phaseCode);
}

float unpackCellPhase(float phaseCode) {
  float trailTag = isTrailCellPhase(phaseCode);
  float payload = phaseCode - trailTag * CELL_PHASE_TRAIL_OFFSET;

  return payload / CELL_PHASE_PAYLOAD_SCALE;
}

vec2 packCellPhase(float phase, float trailTag) {
  float payload = floor(
    clamp(phase, 0.0, 1.0) * CELL_PHASE_PAYLOAD_SCALE + 0.5
  );
  float encoded =
    payload + step(0.5, trailTag) * CELL_PHASE_TRAIL_OFFSET;
  float high = floor(encoded / CELL_PHASE_BYTE_BASE);
  float low = encoded - high * CELL_PHASE_BYTE_BASE;

  return vec2(high, low) / CELL_PHASE_BYTE_SCALE;
}

vec2 packAgeCellPhase(float phase) {
  return packCellPhase(phase, 0.0);
}

vec2 packTrailCellPhase(float phase) {
  return packCellPhase(phase, 1.0);
}
`;
