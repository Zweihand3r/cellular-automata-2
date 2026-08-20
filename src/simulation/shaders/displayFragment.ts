import { cellStateShader } from '../cellState';
import { cellPhaseShader } from '../cellPhase';
import type { LineageDisplayStrategy } from '../lineageEncoding';
import { gradientColorShader } from './gradientColor';
import { createLineageColorShader } from './lineageColor';

const displayFragmentShaderCache = new Map<
  LineageDisplayStrategy,
  string
>();

export function getDisplayFragmentShader(
  lineageDisplayStrategy: LineageDisplayStrategy,
) {
  const cachedShader = displayFragmentShaderCache.get(
    lineageDisplayStrategy,
  );

  if (cachedShader) {
    return cachedShader;
  }

  const shader = createDisplayFragmentShader(lineageDisplayStrategy);
  displayFragmentShaderCache.set(lineageDisplayStrategy, shader);

  return shader;
}

function createDisplayFragmentShader(
  lineageDisplayStrategy: LineageDisplayStrategy,
) {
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
uniform int visualMode;
${lineageUniforms}
uniform vec3 backgroundColor;
uniform vec3 decayAliveColor;
uniform vec3 refractoryAliveColor;
uniform float stateCount;
uniform vec3 monoColor;
uniform vec3 ageColors[12];
uniform float agePositions[12];
uniform int ageStopCount;
uniform vec3 decayColors[12];
uniform float decayPositions[12];
uniform int decayStopCount;
uniform vec3 refractoryColors[12];
uniform float refractoryPositions[12];
uniform int refractoryStopCount;
varying vec2 vUv;

${cellStateShader}
${cellPhaseShader}

const float BYTE_SCALE = 255.0;

${lineageColorShader}

${gradientColorShader}

vec3 colorForAge(float age) {
  return colorForGradient(
    age,
    ageColors,
    agePositions,
    ageStopCount
  );
}

vec3 colorForDecay(float decay) {
  return colorForGradient(
    decay,
    decayColors,
    decayPositions,
    decayStopCount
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
  float alive = isAliveCellState(cell.r);
  // Keep countdown values valid when consumed after the visual-mode branch.
  float stateByte = unpackCellStateByte(cell.r);
  float maximumRefractoryState = max(
    floor(stateCount + 0.5) - 2.0,
    0.0
  );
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
  float decaying =
    isRuleDeadCellState(cell.r) * isDecayCellPhase(phaseCode);
  float phase = unpackCellPhase(phaseCode);
  vec3 liveColor = monoColor;

  if (visualMode == 1 || visualMode == 2) {
    liveColor = colorForAge(phase);
${applyValueLineage}
  } else if (visualMode == 3) {
    liveColor = decayAliveColor;
${applyValueLineage}
  } else if (visualMode == 4) {
    liveColor = refractoryAliveColor;
${applyValueLineage}
  } else {
${applyMonoLineage}
  }

  float showsDecay =
    (visualMode == 2 || visualMode == 3) ? decaying : 0.0;
  float showsRefractory = visualMode == 4 ? refractory : 0.0;
  float showsDeathLineage = max(showsDecay, showsRefractory);
  vec3 deadColor = showsRefractory > 0.5
    ? colorForRefractory(refractoryProgress)
    : showsDecay > 0.5
      ? colorForDecay(phase)
      : backgroundColor;
${applyDeathLineage}

  vec3 glowColor = liveColor * 0.18;
  vec3 color = mix(deadColor, liveColor, alive);
  color += alive * glowColor;

  gl_FragColor = vec4(color, 1.0);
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
