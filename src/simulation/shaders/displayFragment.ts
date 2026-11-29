import { cellStateShader } from '../cellState';
import { cellPhaseShader } from '../cellPhase';
import type { LineageDisplayStrategy } from '../lineageEncoding';
import { gradientColorShader } from './gradientColor';
import { createLineageColorShader } from './lineageColor';
import { cellSizingFactorShader } from './cellSizing';
import {
  createRuleSplitSelectorFunctions,
  createRuleSplitSelectorUniforms,
  type RuleSplitSelectorShaderKind,
} from './ruleSplitSelector';
import {
  createRegionLayerSelection,
  createRegionLayerUniforms,
  type RegionLayerFlag,
} from './regionLayers';

type DisplayRegionSelectorKind = 'none' | RuleSplitSelectorShaderKind;

const DISPLAY_LAYER_FLAGS: readonly RegionLayerFlag[] = [
  'ageLayerEnabled',
  'liveCellsVisible',
  'refractoryLayerEnabled',
  'trailsLayerEnabled',
];

const displayFragmentShaderCache = new Map<string, string>();

export function getDisplayFragmentShader(
  lineageDisplayStrategy: LineageDisplayStrategy,
  regionSelectorKind: DisplayRegionSelectorKind = 'none',
) {
  const cacheKey = `${lineageDisplayStrategy}|${regionSelectorKind}`;
  const cachedShader = displayFragmentShaderCache.get(cacheKey);

  if (cachedShader) {
    return cachedShader;
  }

  const shader = createDisplayFragmentShader(
    lineageDisplayStrategy,
    regionSelectorKind,
  );
  displayFragmentShaderCache.set(cacheKey, shader);

  return shader;
}

function createDisplayFragmentShader(
  lineageDisplayStrategy: LineageDisplayStrategy,
  regionSelectorKind: DisplayRegionSelectorKind,
) {
  // Regional variants read each cell's region state count and layers.
  const regional = regionSelectorKind !== 'none';
  const lineageColorShader =
    lineageDisplayStrategy === 'none'
      ? ''
      : createLineageColorShader(lineageDisplayStrategy);
  const lineageUniforms =
    lineageDisplayStrategy === 'indexed'
      ? `uniform bool deathLineagesEnabled;
uniform float lineageMixAmount;`
      : '';
  const lineageFunctions = createLineageDisplayFunctions(
    lineageDisplayStrategy,
  );
  const applyValueLineage = createValueLineageStatement(
    lineageDisplayStrategy,
  );
  const applyMonoLineage = createMonoLineageStatement(
    lineageDisplayStrategy,
  );
  const applyDeathLineage = createDeathLineageStatement(
    lineageDisplayStrategy,
  );

  return /* glsl */ `
uniform sampler2D stateTexture;
${regional ? `uniform vec2 gridSize;
uniform float secondaryStateCount;
${createRegionLayerUniforms(DISPLAY_LAYER_FLAGS)}
${createRuleSplitSelectorUniforms(regionSelectorKind as RuleSplitSelectorShaderKind)}` : ''}
uniform bool cellSizingEnabled;
// Glow reads exactly alive cells from alpha; it only runs with sizing off.
uniform bool aliveAlpha;
uniform float livingCellSizingMode;
uniform vec2 livingCellSizingRange;
uniform float refractoryCellSizingMode;
uniform vec2 refractoryCellSizingRange;
uniform float trailCellSizingMode;
uniform vec2 trailCellSizingRange;
uniform bool ageLayerEnabled;
uniform bool liveCellsVisible;
uniform bool refractoryLayerEnabled;
uniform bool trailsLayerEnabled;
uniform bool trailAfterRefractory;
${lineageUniforms}
uniform vec3 backgroundColor;
uniform float stateCount;
uniform vec3 monoColor;
uniform vec3 ageColors[12];
uniform float agePositions[12];
uniform int ageStopCount;
uniform vec3 trailColors[12];
uniform float trailPositions[12];
uniform int trailStopCount;
uniform vec3 refractoryColors[12];
uniform float refractoryPositions[12];
uniform int refractoryStopCount;
varying vec2 vUv;

${cellStateShader}
${cellPhaseShader}

const float BYTE_SCALE = 255.0;

${lineageColorShader}

${gradientColorShader}

${cellSizingFactorShader}

${regional
    ? createRuleSplitSelectorFunctions(
        regionSelectorKind as RuleSplitSelectorShaderKind,
      )
    : ''}

vec3 colorForAge(float age) {
  return colorForGradient(
    age,
    ageColors,
    agePositions,
    ageStopCount
  );
}

vec3 colorForTrail(float trail) {
  return colorForGradient(
    trail,
    trailColors,
    trailPositions,
    trailStopCount
  );
}

vec3 colorForRefractory(float progress) {
  return colorForGradient(
    progress,
    refractoryColors,
    refractoryPositions,
    refractoryStopCount
  );
}

${lineageFunctions}

void main() {
  vec4 cell = texture2D(stateTexture, vUv);
${regional ? '  float ruleSplitRegion = ruleSplitRegionForUv(vUv);\n' : ''}${createRegionLayerSelection(
    DISPLAY_LAYER_FLAGS,
    regional ? 'ruleSplitRegion' : null,
  )}
  float storedStateByte = unpackCellStateByte(cell.r);
  float currentStateCount = ${regional
    ? 'mix(stateCount, secondaryStateCount, ruleSplitRegion)'
    : 'stateCount'};
  float maximumRefractoryState = max(
    floor(currentStateCount + 0.5) - 2.0,
    0.0
  );
  float stateByte = ${regional
    ? `mix(
    min(storedStateByte, maximumRefractoryState),
    storedStateByte,
    isAliveCellStateByte(storedStateByte)
  )`
    : 'storedStateByte'};
  float alive = isAliveCellStateByte(stateByte);
  float refractory =
    step(0.5, maximumRefractoryState) *
    isRuleDeadCellStateByte(stateByte) *
    (1.0 - isEmptyCellStateByte(stateByte));
  float refractoryProgress = clamp(
    (maximumRefractoryState - min(stateByte, maximumRefractoryState)) /
      max(maximumRefractoryState - 1.0, 1.0),
    0.0,
    1.0
  );
  refractoryProgress = mix(
    refractoryProgress,
    1.0,
    1.0 - step(1.5, maximumRefractoryState)
  );

  float phaseCode = unpackCellPhaseCode(cell.gb);
  float taggedTrail =
    isRuleDeadCellStateByte(stateByte) * isTrailCellPhase(phaseCode);
  float phase = unpackCellPhase(phaseCode);
  vec3 liveColor = monoColor;

  if (cellAgeLayerEnabled) {
    liveColor = colorForAge(phase);
${applyValueLineage}
  } else {
${applyMonoLineage}
  }

  float visibleTrail = taggedTrail * (
    trailAfterRefractory ? (1.0 - refractory) : 1.0
  );
  float showsTrails = cellTrailsLayerEnabled ? visibleTrail : 0.0;
  float showsRefractory = cellRefractoryLayerEnabled ? refractory : 0.0;
  float showsDeathLineage = max(showsTrails, showsRefractory);
  vec3 deadColor = showsRefractory > 0.5
    ? colorForRefractory(refractoryProgress)
    : showsTrails > 0.5
      ? colorForTrail(phase)
      : backgroundColor;
${applyDeathLineage}

  float visibleLive = alive * (cellLiveCellsVisible ? 1.0 : 0.0);
  vec3 glowColor = liveColor * 0.18;
  vec3 color = mix(deadColor, liveColor, visibleLive);
  color += visibleLive * glowColor;

  float cellFill = 1.0;

  if (cellSizingEnabled) {
    if (visibleLive > 0.5) {
      cellFill = cellSizingValueFor(
        livingCellSizingMode,
        livingCellSizingRange,
        phase
      );
    } else if (showsRefractory > 0.5) {
      cellFill = cellSizingValueFor(
        refractoryCellSizingMode,
        refractoryCellSizingRange,
        refractoryProgress
      );
    } else if (showsTrails > 0.5) {
      cellFill = cellSizingValueFor(
        trailCellSizingMode,
        trailCellSizingRange,
        phase
      );
    }
  }

  gl_FragColor = vec4(color, aliveAlpha ? alive : cellFill);
}
`;
}

function createLineageDisplayFunctions(
  lineageDisplayStrategy: LineageDisplayStrategy,
) {
  if (lineageDisplayStrategy === 'none') {
    return '';
  }

  const mixAmount =
    lineageDisplayStrategy === 'indexed'
      ? 'lineageMixAmount'
      : '1.0';

  return /* glsl */ `
float luminanceFor(vec3 color) {
  return dot(color, vec3(0.299, 0.587, 0.114));
}

vec3 applyLineageValueColor(vec3 baseColor, float lineage) {
  vec3 lineageValueColor =
    colorForLineage(lineage) * luminanceFor(baseColor);

  return mix(baseColor, lineageValueColor, ${mixAmount});
}
`;
}

function createValueLineageStatement(
  lineageDisplayStrategy: LineageDisplayStrategy,
) {
  return lineageDisplayStrategy === 'none'
    ? ''
    : '    liveColor = applyLineageValueColor(liveColor, cell.a);';
}

function createMonoLineageStatement(
  lineageDisplayStrategy: LineageDisplayStrategy,
) {
  if (lineageDisplayStrategy === 'indexed') {
    return `    liveColor = mix(
      liveColor,
      colorForLineage(cell.a),
      lineageMixAmount
    );`;
  }

  return lineageDisplayStrategy === 'hue-saturation'
    ? '    liveColor = applyLineageValueColor(liveColor, cell.a);'
    : '';
}

function createDeathLineageStatement(
  lineageDisplayStrategy: LineageDisplayStrategy,
) {
  if (lineageDisplayStrategy === 'indexed') {
    return `
  if (showsDeathLineage > 0.5 && deathLineagesEnabled) {
    deadColor = applyLineageValueColor(deadColor, cell.a);
  }`;
  }

  return lineageDisplayStrategy === 'hue-saturation'
    ? `
  if (showsDeathLineage > 0.5) {
    deadColor = applyLineageValueColor(deadColor, cell.a);
  }`
    : '';
}
