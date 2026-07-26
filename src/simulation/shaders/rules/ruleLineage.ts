import {
  HUE_SATURATION_MAX_LINEAGE_BYTE,
  type LineageEncoding,
  type LineageRuleStrategy,
} from '../../lineageEncoding';

type LineageNeighbor = {
  id: string;
};

export function createRuleLineageShader({
  lineageEncoding,
  lineageRuleStrategy,
  neighbors,
}: {
  lineageEncoding: LineageEncoding;
  lineageRuleStrategy: LineageRuleStrategy;
  neighbors: readonly LineageNeighbor[];
}) {
  if (lineageRuleStrategy === 'none') {
    return {
      helpers: '',
      transition: '  float nextLineage = 0.0;',
      uniforms: '',
    };
  }

  return {
    helpers: createInheritanceHelpers(lineageEncoding),
    transition: createInheritanceTransition(
      neighbors,
      lineageEncoding,
    ),
    uniforms: createInheritanceUniforms(lineageEncoding),
  };
}

function createInheritanceUniforms(
  lineageEncoding: LineageEncoding,
) {
  return lineageEncoding === 'indexed'
    ? `uniform bool deathLineagesEnabled;
uniform float selectedLineageId;`
    : '';
}

function createInheritanceHelpers(
  lineageEncoding: LineageEncoding,
) {
  const maxLineageByte =
    lineageEncoding === 'hue-saturation'
      ? HUE_SATURATION_MAX_LINEAGE_BYTE
      : 7;

  return /* glsl */ `
float sanitizeLineage(float lineage) {
  float lineageId = floor(lineage * BYTE_SCALE + 0.5);
  float isValid =
    step(0.0, lineageId) *
    step(lineageId, ${maxLineageByte}.0);

  return isValid > 0.5 ? lineageId / BYTE_SCALE : 0.0;
}

float hashCell(vec2 cell) {
  return fract(
    sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453123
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

function createInheritanceTransition(
  neighbors: readonly LineageNeighbor[],
  lineageEncoding: LineageEncoding,
) {
  const deathLineage = lineageEncoding === 'hue-saturation'
    ? 'previousLineage'
    : 'deathLineagesEnabled ? previousLineage : 0.0';
  const fallbackLineage = lineageEncoding === 'hue-saturation'
    ? '0.0'
    : `sanitizeLineage(
    selectedLineageId / BYTE_SCALE
  )`;

  return /* glsl */ `  float targetRank = floor(
    hashCell(floor(vUv * gridSize)) * max(neighbors, 1.0)
  );
  float seenCount = 0.0;
  float inheritedLineage = ${fallbackLineage};

${createLineageSelectionBlock(neighbors)}
  float previousLineage = sanitizeLineage(previousCell.a);
  float liveLineage =
    survives * previousLineage + born * inheritedLineage;
  float deathLineage = ${deathLineage};
  float nextLineage =
    nextState * liveLineage + hasDecay * deathLineage;`;
}

function createLineageSelectionBlock(
  neighbors: readonly LineageNeighbor[],
) {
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
