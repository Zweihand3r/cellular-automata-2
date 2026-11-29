import { cellStateShader } from '../../cellState';
import { cellPhaseShader } from '../../cellPhase';
import type {
  LineageEncoding,
  LineageRuleStrategy,
} from '../../lineageEncoding';
import { createRuleLineageShader } from './ruleLineage';
import {
  createRuleSplitSelectorFunctions,
  createRuleSplitSelectorUniforms,
  type RuleSplitSelectorShaderKind,
} from '../ruleSplitSelector';

export type RuleStepNeighbor = {
  id: string;
  offset: string;
};

export type RuleStepRegionSelectorKind =
  | 'none'
  | RuleSplitSelectorShaderKind;

export function createRuleStepFragmentShader(
  neighbors: readonly RuleStepNeighbor[],
  lineageRuleStrategy: LineageRuleStrategy,
  lineageEncoding: LineageEncoding,
  usesCustomNeighborhoodMask = false,
  regionSelectorKind: RuleStepRegionSelectorKind = 'none',
) {
  const ruleSplitEnabled = regionSelectorKind !== 'none';
  const maskSize = neighbors.length + 1;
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
uniform float survivalMask[${maskSize}];${ruleSplitEnabled ? `
uniform float secondaryBirthMask[${maskSize}];
uniform float secondarySurvivalMask[${maskSize}];
uniform float secondaryStateCount;
${createRuleSplitSelectorUniforms(regionSelectorKind)}` : ''}${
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

${ruleSplitEnabled
    ? createRuleSplitSelectorFunctions(regionSelectorKind)
    : ''}

// The pass runs at grid resolution, so the fragment coordinate is the cell.
// Measured on the GPU, fract on texel-centre coordinates wraps faster than
// integer arithmetic, while whole-texel fetches bound-check faster than
// coordinates; both address exactly the same texel.
vec4 sampleCell(ivec2 cell, ivec2 gridCells, ivec2 offset) {
  if (wrapGrid) {
    return texture2D(stateTexture, fract(vUv + vec2(offset) / gridSize));
  }

  ivec2 position = cell + offset;

  if (
    any(lessThan(position, ivec2(0))) ||
    any(greaterThanEqual(position, gridCells))
  ) {
    return vec4(0.0);
  }

  return texelFetch(stateTexture, position, 0);
}

${lineageShader.helpers}

float advanceTrailPhase(float phase) {
  float advanced = phase + trailStep;

  return trailLoop ? fract(advanced) : min(advanced, 1.0);
}

void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  ivec2 gridCells = ivec2(gridSize);
${ruleSplitEnabled ? '  float ruleSplitRegion = ruleSplitRegionForUv(vUv);\n' : ''}${createNeighborSampleBlock(
  neighbors,
  usesCustomNeighborhoodMask,
)}
  float neighbors = ${createNeighborSumExpression(neighbors)};
  // Counts are whole numbers within the mask arrays, which index directly.
  int neighborCount = int(neighbors + 0.5);
  vec4 previousCell = texelFetch(stateTexture, cell, 0);
  float storedState = unpackCellStateByte(previousCell.r);
  float currentStateCount = ${ruleSplitEnabled
    ? 'mix(stateCount, secondaryStateCount, ruleSplitRegion)'
    : 'stateCount'};
  float maximumRefractoryState = max(
    floor(currentStateCount + 0.5) - 2.0,
    0.0
  );
  float previousState = ${ruleSplitEnabled
    ? `mix(
    min(storedState, maximumRefractoryState),
    storedState,
    isAliveCellStateByte(storedState)
  )`
    : 'storedState'};
  float alive = isAliveCellStateByte(previousState);
  float empty = isEmptyCellStateByte(previousState);
  float ruleDead = isRuleDeadCellStateByte(previousState);
  float refractory = ruleDead * (1.0 - empty);
  float previousPhaseCode = unpackCellPhaseCode(previousCell.gb);
  float trailing =
    ruleDead *
    isTrailCellPhase(previousPhaseCode);
  float previousPhase = unpackCellPhase(previousPhaseCode);
${ruleSplitEnabled ? `  float survives = alive * mix(
    survivalMask[neighborCount],
    secondarySurvivalMask[neighborCount],
    ruleSplitRegion
  );
  float born = empty * mix(
    birthMask[neighborCount],
    secondaryBirthMask[neighborCount],
    ruleSplitRegion
  );` : `  float survives = alive * survivalMask[neighborCount];
  float born = empty * birthMask[neighborCount];`}
  float nextState = max(survives, born);
  float justDied = alive * (1.0 - survives);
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
      (neighbor, index) => `  vec4 neighbor${neighbor.id} = sampleCell(cell, gridCells, ${neighbor.offset});
  float alive${neighbor.id} = isAliveCellState(neighbor${neighbor.id}.r)${
    usesCustomNeighborhoodMask ? ` * customNeighborhoodMask[${index}]` : ''
  };`,
    )
    .join('\n');
}

function createNeighborSumExpression(neighbors: readonly RuleStepNeighbor[]) {
  return neighbors.map((neighbor) => `alive${neighbor.id}`).join(' + ');
}
