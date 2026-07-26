import { cellStateShader } from '../cellState';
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
uniform vec3 monoColor;
uniform vec3 ageColors[12];
uniform float agePositions[12];
uniform int ageStopCount;
uniform vec3 decayColors[12];
uniform float decayPositions[12];
uniform int decayStopCount;
varying vec2 vUv;

${cellStateShader}

const float PHASE_SCALE = 65535.0;
const float BYTE_SCALE = 255.0;

${lineageColorShader}

float unpackPhase(vec2 packed) {
  vec2 bytes = floor(packed * BYTE_SCALE + 0.5);

  return (bytes.x * 256.0 + bytes.y) / PHASE_SCALE;
}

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

${lineageFunctions}

void main() {
  vec4 cell = texture2D(stateTexture, vUv);
  float alive = isAliveCellState(cell.r);
  float decaying = isDecayingCellState(cell.r);
  float phase = unpackPhase(cell.gb);
  vec3 liveColor = monoColor;

  if (visualMode == 1 || visualMode == 2) {
    liveColor = colorForAge(phase);
${applyValueLineage}
  } else if (visualMode == 3) {
    liveColor = decayAliveColor;
${applyValueLineage}
  } else {
${applyMonoLineage}
  }

  float showsDecay =
    (visualMode == 2 || visualMode == 3) ? decaying : 0.0;
  vec3 deadColor =
    showsDecay > 0.5 ? colorForDecay(phase) : backgroundColor;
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
  if (showsDecay > 0.5 && deathLineagesEnabled) {
    deadColor = applyLineageValueColor(deadColor, cell.a);
  }`;
  }

  return lineageDisplayStrategy === 'hue-saturation'
    ? `
  if (showsDecay > 0.5) {
    deadColor = applyLineageValueColor(deadColor, cell.a);
  }`
    : '';
}
