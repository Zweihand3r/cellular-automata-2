import { cellStateShader } from '../cellState';
import { cellPhaseShader } from '../cellPhase';
import {
  createRuleSplitSelectorFunctions,
  createRuleSplitSelectorUniforms,
  type RuleSplitSelectorShaderKind,
} from './ruleSplitSelector';

type BrushRegionSelectorKind = 'none' | RuleSplitSelectorShaderKind;

const brushFragmentShaderCache = new Map<BrushRegionSelectorKind, string>();

export function getBrushFragmentShader(
  regionSelectorKind: BrushRegionSelectorKind = 'none',
) {
  const cachedShader = brushFragmentShaderCache.get(regionSelectorKind);

  if (cachedShader) {
    return cachedShader;
  }

  const shader = createBrushFragmentShader(regionSelectorKind);
  brushFragmentShaderCache.set(regionSelectorKind, shader);

  return shader;
}

function createBrushFragmentShader(
  regionSelectorKind: BrushRegionSelectorKind,
) {
  const usesRegionalStateCount = regionSelectorKind !== 'none';

  return /* glsl */ `
uniform sampler2D stateTexture;
uniform sampler2D brushMaskTexture;
uniform vec2 gridSize;
${usesRegionalStateCount ? `uniform float stateCount;
uniform float secondaryStateCount;
${createRuleSplitSelectorUniforms(
    regionSelectorKind as RuleSplitSelectorShaderKind,
  )}` : ''}
uniform vec2 brushCenter;
uniform vec2 brushMaskSize;
uniform float brushSize;
uniform float brushStampMode;
uniform float brushStampPhase;
uniform float brushRefractoryState;
uniform float lineageId;
uniform float brushOperation;
uniform float brushShape;
uniform float brushUseMask;
varying vec2 vUv;

${cellStateShader}
${cellPhaseShader}

const float BYTE_SCALE = 255.0;
const float MAX_LINEAGE_ID = 7.0;

${usesRegionalStateCount
    ? `${createRuleSplitSelectorFunctions(
      regionSelectorKind as RuleSplitSelectorShaderKind,
    )}
float maximumBrushRefractoryState() {
  float currentStateCount = mix(
    stateCount,
    secondaryStateCount,
    ruleSplitRegionForUv(vUv)
  );

  return max(floor(currentStateCount + 0.5) - 2.0, 0.0);
}`
    : ''}

float squareMask(vec2 cell, vec2 brushMin, vec2 brushMax) {
  return
    step(brushMin.x, cell.x) *
    step(cell.x, brushMax.x) *
    step(brushMin.y, cell.y) *
    step(cell.y, brushMax.y);
}

float circleMask(vec2 cell, vec2 shapeCenter, float safeSize) {
  float radius = safeSize <= 2.0 ? safeSize * 0.5 : (safeSize - 1.0) * 0.5;

  return 1.0 - step(radius + 0.001, distance(cell, shapeCenter));
}

float diamondMask(vec2 cell, vec2 shapeCenter, float safeSize) {
  float radius = safeSize <= 2.0 ? safeSize * 0.5 : (safeSize - 1.0) * 0.5;
  vec2 delta = abs(cell - shapeCenter);

  return 1.0 - step(radius + 0.001, delta.x + delta.y);
}

float brushMask(vec2 cell, vec2 brushMin, vec2 brushMax, float safeSize) {
  vec2 shapeCenter = (brushMin + brushMax) * 0.5;

  if (brushShape < 0.5) {
    return squareMask(cell, brushMin, brushMax);
  }

  if (brushShape < 1.5) {
    return diamondMask(cell, shapeCenter, safeSize);
  }

  return circleMask(cell, shapeCenter, safeSize);
}

float customMask(vec2 cell, vec2 brushMin) {
  vec2 local = cell - brushMin;
  float insideMask =
    step(0.0, local.x) *
    step(local.x, brushMaskSize.x - 1.0) *
    step(0.0, local.y) *
    step(local.y, brushMaskSize.y - 1.0);

  if (insideMask < 0.5) {
    return 0.0;
  }

  vec2 maskUv = (local + 0.5) / brushMaskSize;

  return texture2D(brushMaskTexture, maskUv).r;
}

void main() {
  vec4 previousCell = texture2D(stateTexture, vUv);
  vec2 cell = floor(vUv * gridSize);
  float safeSize = max(1.0, floor(brushSize));
  vec2 stampSize = brushUseMask > 0.5
    ? brushMaskSize
    : vec2(safeSize);
  vec2 brushMin = brushCenter - floor((stampSize - 1.0) * 0.5);
  vec2 brushMax = brushMin + stampSize - 1.0;
  float coverage = brushUseMask > 0.5
    ? customMask(cell, brushMin)
    : brushMask(cell, brushMin, brushMax, safeSize);
  float mask = step(0.5, coverage * BYTE_SCALE);

  if (mask > 0.5) {
    if (brushOperation < 0.5) {
      gl_FragColor = vec4(CELL_STATE_DEAD, 0.0, 0.0, 0.0);
      return;
    }

    float safeLineageId = clamp(floor(lineageId + 0.5), 0.0, MAX_LINEAGE_ID);

    if (brushStampMode < 0.5) {
      gl_FragColor = vec4(
        CELL_STATE_ALIVE,
        packAgeCellPhase(brushStampPhase),
        safeLineageId / BYTE_SCALE
      );
      return;
    }

    float requestedRefractoryState =
      clamp(floor(brushRefractoryState + 0.5), 1.0, 254.0);
    float refractoryState = brushStampMode < 1.5
      ? 0.0
      : ${usesRegionalStateCount
        ? `step(0.5, maximumBrushRefractoryState()) * min(
          requestedRefractoryState,
          maximumBrushRefractoryState()
        )`
        : 'requestedRefractoryState'};
    gl_FragColor = vec4(
      refractoryState / BYTE_SCALE,
      packTrailCellPhase(brushStampPhase),
      safeLineageId / BYTE_SCALE
    );
    return;
  }

  gl_FragColor = previousCell;
}
`;
}

export const brushFragmentShader = getBrushFragmentShader();
