import { cellStateShader } from '../cellState';
import type { LineageDisplayStrategy } from '../lineageEncoding';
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

float transitionWeight(float fromPosition, float toPosition, float age) {
  if (toPosition <= fromPosition) {
    return step(toPosition, age);
  }

  return smoothstep(fromPosition, toPosition, age);
}

vec3 colorForGradient(
  float value,
  vec3 colors[12],
  float positions[12],
  int stopCount
) {
  vec3 color = colors[0];

  if (stopCount > 1) {
    color = mix(
      color,
      colors[1],
      transitionWeight(positions[0], positions[1], value)
    );
  }
  if (stopCount > 2) {
    color = mix(
      color,
      colors[2],
      transitionWeight(positions[1], positions[2], value)
    );
  }
  if (stopCount > 3) {
    color = mix(
      color,
      colors[3],
      transitionWeight(positions[2], positions[3], value)
    );
  }
  if (stopCount > 4) {
    color = mix(
      color,
      colors[4],
      transitionWeight(positions[3], positions[4], value)
    );
  }
  if (stopCount > 5) {
    color = mix(
      color,
      colors[5],
      transitionWeight(positions[4], positions[5], value)
    );
  }
  if (stopCount > 6) {
    color = mix(
      color,
      colors[6],
      transitionWeight(positions[5], positions[6], value)
    );
  }
  if (stopCount > 7) {
    color = mix(
      color,
      colors[7],
      transitionWeight(positions[6], positions[7], value)
    );
  }
  if (stopCount > 8) {
    color = mix(
      color,
      colors[8],
      transitionWeight(positions[7], positions[8], value)
    );
  }
  if (stopCount > 9) {
    color = mix(
      color,
      colors[9],
      transitionWeight(positions[8], positions[9], value)
    );
  }
  if (stopCount > 10) {
    color = mix(
      color,
      colors[10],
      transitionWeight(positions[9], positions[10], value)
    );
  }
  if (stopCount > 11) {
    color = mix(
      color,
      colors[11],
      transitionWeight(positions[10], positions[11], value)
    );
  }

  return color;
}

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
