export const displayFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform sampler2D previousStateTexture;
uniform vec2 gridSize;
uniform bool wrapGrid;
uniform int visualMode;
uniform bool lineageColorEnabled;
uniform float lineageMixAmount;
uniform vec3 backgroundColor;
uniform vec3 lineageColors[8];
uniform vec3 decayAliveColor;
uniform vec3 eventColors[4];
uniform vec3 monoColor;
uniform vec3 neighborAliveColor;
uniform float neighborCountTarget;
uniform vec3 ageColors[12];
uniform float agePositions[12];
uniform int ageStopCount;
uniform vec3 neighborColors[12];
uniform float neighborPositions[12];
uniform int neighborStopCount;
uniform vec3 decayColors[12];
uniform float decayPositions[12];
uniform int decayStopCount;
varying vec2 vUv;

const float PHASE_SCALE = 65535.0;
const float BYTE_SCALE = 255.0;
const float MAX_LINEAGE_ID = 7.0;

float unpackPhase(vec2 packed) {
  vec2 bytes = floor(packed * BYTE_SCALE + 0.5);

  return (bytes.x * 256.0 + bytes.y) / PHASE_SCALE;
}

float cellAt(vec2 offset) {
  vec2 sampleUv = vUv + offset / gridSize;

  if (wrapGrid) {
    sampleUv = fract(sampleUv);
  } else if (
    sampleUv.x < 0.0 ||
    sampleUv.y < 0.0 ||
    sampleUv.x >= 1.0 ||
    sampleUv.y >= 1.0
  ) {
    return 0.0;
  }

  return step(0.5, texture2D(stateTexture, sampleUv).r);
}

float neighborCount() {
  return
    cellAt(vec2(-1.0, -1.0)) +
    cellAt(vec2( 0.0, -1.0)) +
    cellAt(vec2( 1.0, -1.0)) +
    cellAt(vec2(-1.0,  0.0)) +
    cellAt(vec2( 1.0,  0.0)) +
    cellAt(vec2(-1.0,  1.0)) +
    cellAt(vec2( 0.0,  1.0)) +
    cellAt(vec2( 1.0,  1.0));
}

float transitionWeight(float fromPosition, float toPosition, float age) {
  if (toPosition <= fromPosition) {
    return step(toPosition, age);
  }

  return smoothstep(fromPosition, toPosition, age);
}

vec3 colorForGradient(float value, vec3 colors[12], float positions[12], int stopCount) {
  vec3 color = colors[0];

  if (stopCount > 1) {
    color = mix(color, colors[1], transitionWeight(positions[0], positions[1], value));
  }
  if (stopCount > 2) {
    color = mix(color, colors[2], transitionWeight(positions[1], positions[2], value));
  }
  if (stopCount > 3) {
    color = mix(color, colors[3], transitionWeight(positions[2], positions[3], value));
  }
  if (stopCount > 4) {
    color = mix(color, colors[4], transitionWeight(positions[3], positions[4], value));
  }
  if (stopCount > 5) {
    color = mix(color, colors[5], transitionWeight(positions[4], positions[5], value));
  }
  if (stopCount > 6) {
    color = mix(color, colors[6], transitionWeight(positions[5], positions[6], value));
  }
  if (stopCount > 7) {
    color = mix(color, colors[7], transitionWeight(positions[6], positions[7], value));
  }
  if (stopCount > 8) {
    color = mix(color, colors[8], transitionWeight(positions[7], positions[8], value));
  }
  if (stopCount > 9) {
    color = mix(color, colors[9], transitionWeight(positions[8], positions[9], value));
  }
  if (stopCount > 10) {
    color = mix(color, colors[10], transitionWeight(positions[9], positions[10], value));
  }
  if (stopCount > 11) {
    color = mix(color, colors[11], transitionWeight(positions[10], positions[11], value));
  }

  return color;
}

vec3 colorForAge(float age) {
  return colorForGradient(age, ageColors, agePositions, ageStopCount);
}

vec3 colorForNeighbor(float neighborAmount) {
  return colorForGradient(neighborAmount, neighborColors, neighborPositions, neighborStopCount);
}

vec3 colorForDecay(float decay) {
  vec3 color = decayColors[0];

  if (decayStopCount > 1) {
    color = mix(color, decayColors[1], transitionWeight(decayPositions[0], decayPositions[1], decay));
  }
  if (decayStopCount > 2) {
    color = mix(color, decayColors[2], transitionWeight(decayPositions[1], decayPositions[2], decay));
  }
  if (decayStopCount > 3) {
    color = mix(color, decayColors[3], transitionWeight(decayPositions[2], decayPositions[3], decay));
  }
  if (decayStopCount > 4) {
    color = mix(color, decayColors[4], transitionWeight(decayPositions[3], decayPositions[4], decay));
  }
  if (decayStopCount > 5) {
    color = mix(color, decayColors[5], transitionWeight(decayPositions[4], decayPositions[5], decay));
  }
  if (decayStopCount > 6) {
    color = mix(color, decayColors[6], transitionWeight(decayPositions[5], decayPositions[6], decay));
  }
  if (decayStopCount > 7) {
    color = mix(color, decayColors[7], transitionWeight(decayPositions[6], decayPositions[7], decay));
  }
  if (decayStopCount > 8) {
    color = mix(color, decayColors[8], transitionWeight(decayPositions[7], decayPositions[8], decay));
  }
  if (decayStopCount > 9) {
    color = mix(color, decayColors[9], transitionWeight(decayPositions[8], decayPositions[9], decay));
  }
  if (decayStopCount > 10) {
    color = mix(color, decayColors[10], transitionWeight(decayPositions[9], decayPositions[10], decay));
  }
  if (decayStopCount > 11) {
    color = mix(color, decayColors[11], transitionWeight(decayPositions[10], decayPositions[11], decay));
  }

  return color;
}

float lineageIdFor(float lineage) {
  float lineageId = floor(lineage * BYTE_SCALE + 0.5);
  float isValid = step(0.0, lineageId) * step(lineageId, MAX_LINEAGE_ID);

  return isValid > 0.5 ? lineageId : 0.0;
}

vec3 colorForLineage(float lineage) {
  float lineageId = lineageIdFor(lineage);
  vec3 color = lineageColors[0];

  if (abs(lineageId - 1.0) < 0.5) {
    color = lineageColors[1];
  }
  if (abs(lineageId - 2.0) < 0.5) {
    color = lineageColors[2];
  }
  if (abs(lineageId - 3.0) < 0.5) {
    color = lineageColors[3];
  }
  if (abs(lineageId - 4.0) < 0.5) {
    color = lineageColors[4];
  }
  if (abs(lineageId - 5.0) < 0.5) {
    color = lineageColors[5];
  }
  if (abs(lineageId - 6.0) < 0.5) {
    color = lineageColors[6];
  }
  if (abs(lineageId - 7.0) < 0.5) {
    color = lineageColors[7];
  }

  return color;
}

float luminanceFor(vec3 color) {
  return dot(color, vec3(0.299, 0.587, 0.114));
}

vec3 mixLineageHue(vec3 baseColor, float lineage) {
  vec3 lineageColor = colorForLineage(lineage);
  vec3 lineageValueColor = lineageColor * luminanceFor(baseColor);

  return mix(baseColor, lineageValueColor, lineageMixAmount);
}

void main() {
  vec4 cell = texture2D(stateTexture, vUv);
  float alive = step(0.5, cell.r);
  float wasAlive = step(0.5, texture2D(previousStateTexture, vUv).r);
  float phase = unpackPhase(cell.gb);
  vec3 liveColor = monoColor;

  if (visualMode == 1) {
    liveColor = wasAlive > 0.5 ? eventColors[1] : eventColors[0];
  } else if (visualMode == 2) {
    liveColor = colorForAge(phase);

    if (lineageColorEnabled) {
      liveColor = mixLineageHue(liveColor, cell.a);
    }
  } else if (visualMode == 3) {
    liveColor = decayAliveColor;
  } else if (lineageColorEnabled) {
    liveColor = mix(liveColor, colorForLineage(cell.a), lineageMixAmount);
  }

  vec3 deadColor = visualMode == 3 && phase > 0.0 ? colorForDecay(phase) : backgroundColor;

  if (visualMode == 1 && alive <= 0.5) {
    deadColor = wasAlive > 0.5 ? eventColors[2] : eventColors[3];
  }

  if (visualMode == 4) {
    vec3 neighborColor = colorForNeighbor(neighborCount() / 8.0);

    if (neighborCountTarget < 0.5) {
      liveColor = lineageColorEnabled
        ? mixLineageHue(neighborColor, cell.a)
        : neighborColor;
    } else {
      liveColor = lineageColorEnabled
        ? colorForLineage(cell.a)
        : neighborAliveColor;
      deadColor = neighborColor;
    }
  }

  vec3 glowColor = liveColor * 0.18;
  vec3 color = mix(deadColor, liveColor, alive);
  color += alive * glowColor;

  gl_FragColor = vec4(color, 1.0);
}
`;
