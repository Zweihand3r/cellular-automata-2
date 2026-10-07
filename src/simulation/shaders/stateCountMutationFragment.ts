import { cellStateShader } from '../cellState';
import {
  createRuleSplitSelectorFunctions,
  createRuleSplitSelectorUniforms,
  type RuleSplitSelectorShaderKind,
} from './ruleSplitSelector';

type StateCountMutationRegionSelectorKind =
  | 'none'
  | RuleSplitSelectorShaderKind;

const stateCountMutationFragmentShaderCache = new Map<string, string>();

export function getStateCountMutationFragmentShader(
  regionSelectorKind: StateCountMutationRegionSelectorKind = 'none',
) {
  const cachedShader = stateCountMutationFragmentShaderCache.get(
    regionSelectorKind,
  );

  if (cachedShader) {
    return cachedShader;
  }

  const shader = createStateCountMutationFragmentShader(regionSelectorKind);
  stateCountMutationFragmentShaderCache.set(regionSelectorKind, shader);

  return shader;
}

function createStateCountMutationFragmentShader(
  regionSelectorKind: StateCountMutationRegionSelectorKind,
) {
  const usesRegionalStateCount = regionSelectorKind !== 'none';

  return /* glsl */ `
uniform sampler2D stateTexture;
uniform float stateCount;
${usesRegionalStateCount ? `uniform vec2 gridSize;
uniform float secondaryStateCount;
${createRuleSplitSelectorUniforms(regionSelectorKind as RuleSplitSelectorShaderKind)}` : ''}
varying vec2 vUv;

${cellStateShader}

${usesRegionalStateCount
    ? createRuleSplitSelectorFunctions(
        regionSelectorKind as RuleSplitSelectorShaderKind,
      )
    : ''}

void main() {
  vec4 cell = texture2D(stateTexture, vUv);
  float cellState = unpackCellStateByte(cell.r);
  float currentStateCount = ${usesRegionalStateCount
    ? 'mix(stateCount, secondaryStateCount, ruleSplitRegionForUv(vUv))'
    : 'stateCount'};
  float maximumRefractoryState = max(
    floor(currentStateCount + 0.5) - 2.0,
    0.0
  );
  float refractory =
    isRuleDeadCellStateByte(cellState) *
    (1.0 - isEmptyCellStateByte(cellState));
  float nextCellState = mix(
    cellState,
    min(cellState, maximumRefractoryState),
    refractory
  );

  gl_FragColor = vec4(
    nextCellState / CELL_STATE_BYTE_SCALE,
    cell.gba
  );
}
`;
}

export const stateCountMutationFragmentShader =
  getStateCountMutationFragmentShader();
