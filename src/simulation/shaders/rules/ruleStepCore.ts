import { cellStateShader } from '../../cellState';
import { cellPhaseShader } from '../../cellPhase';
import type {
  LineageEncoding,
  LineageRuleStrategy,
} from '../../lineageEncoding';
import { createRuleLineageShader } from './ruleLineage';

export type RuleStepNeighbor = {
  id: string;
  offset: string;
};

export function createRuleStepFragmentShader(
  neighbors: readonly RuleStepNeighbor[],
  maxNeighborCount: number,
  lineageRuleStrategy: LineageRuleStrategy,
  lineageEncoding: LineageEncoding,
  usesCustomNeighborhoodMask = false,
) {
  const maskSize = maxNeighborCount + 1;
  const lineageShader = createRuleLineageShader({
    lineageEncoding,
    lineageRuleStrategy,
    neighbors,
  });

  return /* glsl */ `
uniform sampler2D stateTexture;
uniform vec2 gridSize;
uniform bool wrapGrid;
uniform float birthMask[${maskSize}];
uniform float survivalMask[${maskSize}];${
  usesCustomNeighborhoodMask
    ? `\nuniform float customNeighborhoodMask[${neighbors.length}];`
    : ''
}
uniform float ageStep;
uniform bool ageLoop;
uniform float trailStep;
uniform bool trailLoop;
uniform bool trailAfterRefractory;
uniform float stateCount;
${lineageShader.uniforms}
varying vec2 vUv;

${cellStateShader}
${cellPhaseShader}

const float BYTE_SCALE = 255.0;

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

${lineageShader.helpers}

float advanceTrailPhase(float phase) {
  float advanced = phase + trailStep;

  return trailLoop ? fract(advanced) : min(advanced, 1.0);
}

void main() {
${createNeighborSampleBlock(neighbors, usesCustomNeighborhoodMask)}
  float neighbors = ${createNeighborSumExpression(neighbors)};
  vec4 previousCell = texture2D(stateTexture, vUv);
  float previousState = unpackCellStateByte(previousCell.r);
  float alive = isAliveCellStateByte(previousState);
  float empty = isEmptyCellStateByte(previousState);
  float ruleDead = isRuleDeadCellStateByte(previousState);
  float refractory = ruleDead * (1.0 - empty);
  float previousPhaseCode = unpackCellPhaseCode(previousCell.gb);
  float trailing =
    ruleDead *
    isTrailCellPhase(previousPhaseCode);
  float previousPhase = unpackCellPhase(previousPhaseCode);
  float survives = alive * enabledFor(neighbors, survivalMask);
  float born = empty * enabledFor(neighbors, birthMask);
  float nextState = max(survives, born);
  float justDied = alive * (1.0 - survives);
  float maximumRefractoryState = max(floor(stateCount + 0.5) - 2.0, 0.0);
  float nextRefractoryState =
    justDied * maximumRefractoryState +
    refractory * max(min(previousState, maximumRefractoryState) - 1.0, 0.0);
  float aged = survives * (previousPhase + ageStep) + born * ageStep;
  float nextAge = ageLoop ? fract(aged) : min(aged, 1.0);
  float continuesTrail = trailing * (1.0 - nextState);
  float hasTrail = max(justDied, continuesTrail);
  float nextTrail = 0.0;

  if (justDied > 0.5) {
    bool waitsForRefractoryRelease =
      trailAfterRefractory && nextRefractoryState > 0.5;
    nextTrail = waitsForRefractoryRelease
      ? 0.0
      : advanceTrailPhase(0.0);
  } else if (continuesTrail > 0.5) {
    bool remainsWaiting =
      trailAfterRefractory &&
      refractory > 0.5 &&
      nextRefractoryState > 0.5;
    nextTrail = remainsWaiting
      ? previousPhase
      : advanceTrailPhase(previousPhase);
  }
  vec2 packedPhase =
    nextState * packAgeCellPhase(nextAge) +
    hasTrail * packTrailCellPhase(nextTrail);
${lineageShader.transition}
  float nextCellState =
    nextState * CELL_STATE_ALIVE +
    nextRefractoryState / CELL_STATE_BYTE_SCALE;

  gl_FragColor = vec4(nextCellState, packedPhase, nextLineage);
}
`;
}

function createNeighborSampleBlock(
  neighbors: readonly RuleStepNeighbor[],
  usesCustomNeighborhoodMask: boolean,
) {
  return neighbors
    .map(
      (neighbor, index) => `  vec4 neighbor${neighbor.id} = sampleCell(${neighbor.offset});
  float alive${neighbor.id} = isAliveCellState(neighbor${neighbor.id}.r)${
    usesCustomNeighborhoodMask ? ` * customNeighborhoodMask[${index}]` : ''
  };`,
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

function createNeighborSumExpression(neighbors: readonly RuleStepNeighbor[]) {
  return neighbors.map((neighbor) => `alive${neighbor.id}`).join(' + ');
}
