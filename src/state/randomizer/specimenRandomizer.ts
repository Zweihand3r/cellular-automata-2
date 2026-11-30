import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  getSpecimen,
  ROLLING_SPECIMEN_IDS,
  SPECIMEN_IDS,
  type SpecimenFleet,
  type SpecimenHeading,
  type SpecimenId,
  type SpecimenLook,
  type SpecimenSelection,
  type SpecimenStaging,
} from '../../constants/specimens';
import type {
  FixedPatternSettings,
  PatternTransform,
} from '../../simulation/patterns/fixedPattern';
import {
  getLoadedDecodedPatternOrNull,
  getPatternDefinition,
  loadDecodedPattern,
} from '../../simulation/patterns/patternCatalog';
import { DEFAULT_PATTERN_PLACEMENT } from '../../simulation/patterns/patternPlacement';
import {
  getPatternDocumentedRule,
  matchesPatternDocumentedRule,
} from '../../simulation/patterns/patternRules';
import { matchesRuleNeighborhoodOffsets } from '../../simulation/rules/ruleNeighborhood';
import {
  choose,
  pickWeighted,
  randomFloat,
  randomInteger,
} from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import { createPatternDocumentedRuleUpdate } from '../instrument/patternRuleUpdate';
import type { RandomizerLocks } from './randomizerTypes';

// What a Specimens roll keeps. A full roll follows its locks; a Seed roll
// keeps the rule (and a locked seed mode); a Visual roll keeps the rule and
// the seed. Rule rolls would break any specimen, so they use Random.
export type SpecimenRollKind = 'full' | 'seed' | 'visual' | 'rule';

// Why a roll cannot take Specimens, so it uses Random: regions are on (a
// pattern runs on Region A's rule only), a Rule roll, a kept rule no fitting
// specimen uses, or a kept seed that is not a specimen. 'grid': no specimen
// fits the grid (or none has loaded yet, or all have weight 0).
export type SpecimensUnavailableReason =
  | 'regions'
  | 'rule-roll'
  | 'rule'
  | 'seed'
  | 'grid';

export type SpecimenBoard = Pick<
  InstrumentState,
  | 'fixedSeedPattern'
  | 'gridMetrics'
  | 'rule'
  | 'ruleNeighborhoodMask'
  | 'ruleSplit'
  | 'ruleSplitTemporarilyEnabled'
  | 'seedModeId'
>;

type SpecimenStage = {
  heading: SpecimenHeading;
  height: number;
  transform: PatternTransform;
  width: number;
};

// A rolled line of copies along one grid axis.
type SpecimenLine = {
  axis: 'x' | 'y';
  count: number;
  gap: number;
};

const SINGLE_COPY: SpecimenLine = { axis: 'x', count: 1, gap: 0 };

const D4_TRANSFORMS: readonly PatternTransform[] = [false, true].flatMap(
  (reflected) => ([0, 1, 2, 3] as const).map((rotation) => ({
    reflected,
    rotation,
  })),
);

// A centred specimen does not travel.
const STILL: SpecimenHeading = [0, 0];

// Rolls pick only from loaded payloads, so they stay synchronous. The
// rolling specimens are few and small, so they load once when the
// randomizer starts.
export function preloadSpecimenPatterns() {
  for (const id of ROLLING_SPECIMEN_IDS) {
    // A failed load stays recorded in the catalogue; that specimen sits out.
    loadDecodedPattern(getSpecimen(id).patternId).catch(() => undefined);
  }
}

export function getSpecimensUnavailableReason(
  board: SpecimenBoard,
  locks: RandomizerLocks,
  kind: SpecimenRollKind,
  selection: SpecimenSelection = 'any',
): SpecimensUnavailableReason | null {
  if (kind === 'rule') {
    return 'rule-roll';
  }

  // A full roll ends a Regions roll's temporary regions before it rolls.
  const regionsOn = kind === 'full'
    ? board.ruleSplit.enabled && !board.ruleSplitTemporarilyEnabled
    : board.ruleSplit.enabled;

  if (regionsOn) {
    return 'regions';
  }

  if (keepsSeed(locks, kind)) {
    const current = getCurrentSpecimenId(board);

    if (!current || (selection !== 'any' && selection !== current)) {
      return 'seed';
    }

    return keepsRule(locks, kind) && !matchesSpecimenRule(board, current)
      ? 'rule'
      : null;
  }

  const fitting = getSelectedIds(selection)
    .filter((id) => canStage(id, board));

  if (fitting.length === 0) {
    return 'grid';
  }

  return fitting.some((id) => fitsKeptRule(board, locks, kind, id))
    ? null
    : 'rule';
}

export function canRollSpecimens(
  board: SpecimenBoard,
  locks: RandomizerLocks,
  kind: SpecimenRollKind,
  selection: SpecimenSelection = 'any',
) {
  return getSpecimensUnavailableReason(board, locks, kind, selection) === null;
}

// The specimen a roll stages: the kept seed's, or one picked by weight among
// those that fit the grid and the roll's kept rule or neighbourhood (only
// the selected one, when one is). Undefined when none can.
export function chooseSpecimen(
  board: SpecimenBoard,
  locks: RandomizerLocks,
  kind: SpecimenRollKind,
  selection: SpecimenSelection = 'any',
): SpecimenId | undefined {
  if (!canRollSpecimens(board, locks, kind, selection)) {
    return undefined;
  }

  if (keepsSeed(locks, kind)) {
    return getCurrentSpecimenId(board);
  }

  const candidates = getSelectedIds(selection).filter((id) =>
    canStage(id, board) && fitsKeptRule(board, locks, kind, id));

  return candidates.length > 0
    ? pickWeighted(candidates.map((id) => ({
        value: id,
        weight: getSpecimen(id).weight,
      })))
    : undefined;
}

// The specimen's own rule, neighbourhood, and preset.
export function createSpecimenRulePatch(
  state: InstrumentState,
  id: SpecimenId,
): Partial<InstrumentState> {
  return createPatternDocumentedRuleUpdate(state, getSpecimen(id).patternId)
    ?? {};
}

// The specimen behind the current seed, when it is a fixed specimen
// pattern (the first specimen on that pattern).
export function getCurrentSpecimenId(
  board: Pick<SpecimenBoard, 'fixedSeedPattern' | 'seedModeId'>,
): SpecimenId | undefined {
  return board.seedModeId === 'fixed'
    ? SPECIMEN_IDS.find((id) =>
        getSpecimen(id).patternId === board.fixedSeedPattern.patternId)
    : undefined;
}

// A specimen's look, or the Specimens focus's own weights when the board
// has no specimen (as for a shuffle).
export function getSpecimenLook(id: SpecimenId | undefined): SpecimenLook {
  if (id !== undefined) {
    return getSpecimen(id).look;
  }

  const { visual } = RANDOMIZER_CONFIG['2d'];

  return {
    compositionWeights: visual.compositionWeights.specimens,
    familyStrategyWeights: visual.familyStrategyWeights.specimens,
    presetChance: visual.presetChance.specimens,
    presetBoosts: visual.presetBoosts.specimens,
  };
}

// Places the specimen for the grid by its staging, in a random rotation or
// reflection that fits; undefined when none fits.
export function stageSpecimen(
  id: SpecimenId,
  board: Pick<SpecimenBoard, 'gridMetrics'>,
): FixedPatternSettings | undefined {
  const specimen = getSpecimen(id);
  const stages = getFittingStages(id, board.gridMetrics);

  if (stages.length === 0) {
    return undefined;
  }

  const stage = choose(stages);
  const { staging } = specimen;
  const line = staging.kind === 'trailing-edge' && staging.fleet
    ? rollFleetLine(stage, staging.fleet, board.gridMetrics)
    : SINGLE_COPY;
  // The whole line is placed as one box.
  const box = {
    ...stage,
    width: getLineLength(line, 'x', stage.width),
    height: getLineLength(line, 'y', stage.height),
  };
  const { left, top } = staging.kind === 'centre'
    ? placeCentred(box, board.gridMetrics)
    : placeAtTrailingEdge(box, board.gridMetrics);
  const { columns, rows } = board.gridMetrics;

  return {
    patternId: specimen.patternId,
    transform: stage.transform,
    placement: {
      ...DEFAULT_PATTERN_PLACEMENT,
      ...(line.count > 1
        ? {
            mode: 'repeat',
            columns: line.axis === 'x' ? line.count : 1,
            rows: line.axis === 'y' ? line.count : 1,
            gapX: line.axis === 'x' ? line.gap : 0,
            gapY: line.axis === 'y' ? line.gap : 0,
          }
        : {}),
      // Offsets move the centred box. Engine rows run bottom-up, so a box
      // `top` cells below the grid's top edge starts at row
      // rows - top - height.
      xOffset: left - Math.floor((columns - box.width) / 2),
      yOffset: (rows - top - box.height)
        - Math.floor((rows - box.height) / 2),
    },
  };
}

// A fleet flies as a line across its heading: a column for a horizontal
// heading, a row for a vertical one, either for a diagonal one. It rolls 1
// to as many copies as fit along that side less the minimum edge margin,
// then a gap in the fleet's range, as wide as still fits.
function rollFleetLine(
  stage: SpecimenStage,
  { gapRange: [minimumGap, maximumGap] }: SpecimenFleet,
  { columns, rows }: SpecimenBoard['gridMetrics'],
): SpecimenLine {
  const [dx, dy] = stage.heading;
  const axis = dy === 0 ? 'y' : dx === 0 ? 'x' : choose(['x', 'y'] as const);
  const size = axis === 'x' ? stage.width : stage.height;
  const room = (axis === 'x' ? columns : rows)
    - RANDOMIZER_CONFIG['2d'].specimens.minimumEdgeMargin;
  const count = randomInteger(
    1,
    Math.max(1, Math.floor((room + minimumGap) / (size + minimumGap))),
  );

  if (count === 1) {
    return { axis, count, gap: 0 };
  }

  const widestGap = Math.floor((room - count * size) / (count - 1));
  const maximumFittingGap = Math.max(
    minimumGap,
    Math.min(maximumGap, widestGap),
  );

  return { axis, count, gap: randomInteger(minimumGap, maximumFittingGap) };
}

function getLineLength(line: SpecimenLine, axis: 'x' | 'y', size: number) {
  return line.axis === axis
    ? line.count * size + (line.count - 1) * line.gap
    : size;
}

// The specimens a roll may stage: every rolling one, or the selected one
// unless it has weight 0.
function getSelectedIds(selection: SpecimenSelection): readonly SpecimenId[] {
  if (selection === 'any') {
    return ROLLING_SPECIMEN_IDS;
  }

  return getSpecimen(selection).weight > 0 ? [selection] : [];
}

function keepsSeed(locks: RandomizerLocks, kind: SpecimenRollKind) {
  switch (kind) {
    case 'full':
      return locks.seed || locks.seedMode;
    case 'seed':
      return locks.seedMode;
    default:
      return true;
  }
}

function keepsRule(locks: RandomizerLocks, kind: SpecimenRollKind) {
  return kind !== 'full' || locks.rule;
}

function fitsKeptRule(
  board: SpecimenBoard,
  locks: RandomizerLocks,
  kind: SpecimenRollKind,
  id: SpecimenId,
) {
  if (keepsRule(locks, kind)) {
    return matchesSpecimenRule(board, id);
  }

  return !locks.ruleNeighborhood || matchesRuleNeighborhoodOffsets(
    board.ruleNeighborhoodMask.offsets,
    getPatternDocumentedRule(getPatternDefinition(getSpecimen(id).patternId))
      .neighborhoodOffsets,
  );
}

function matchesSpecimenRule(board: SpecimenBoard, id: SpecimenId) {
  return matchesPatternDocumentedRule(
    getPatternDefinition(getSpecimen(id).patternId),
    board.rule,
    board.ruleNeighborhoodMask,
  );
}

function canStage(id: SpecimenId, board: SpecimenBoard) {
  return getLoadedDecodedPatternOrNull(getSpecimen(id).patternId) !== null
    && getFittingStages(id, board.gridMetrics).length > 0;
}

function placeCentred(
  stage: SpecimenStage,
  { columns, rows }: SpecimenBoard['gridMetrics'],
) {
  return {
    left: Math.floor((columns - stage.width) / 2),
    top: Math.floor((rows - stage.height) / 2),
  };
}

// Against the edges behind the heading, a margin in. A diagonal stream
// reaches the near long side after crossing the short one, so the specimen
// also slides along the long side by up to their difference.
function placeAtTrailingEdge(
  stage: SpecimenStage,
  { columns, rows }: SpecimenBoard['gridMetrics'],
) {
  const { edgeMarginRange, minimumEdgeMargin } =
    RANDOMIZER_CONFIG['2d'].specimens;
  const margin = Math.max(
    minimumEdgeMargin,
    Math.round(randomFloat(...edgeMarginRange) * Math.min(columns, rows)),
  );
  const [dx, dy] = stage.heading;
  const slide = dx !== 0 && dy !== 0
    ? randomInteger(0, Math.abs(columns - rows))
    : 0;

  return {
    left: placeOnAxis(dx, columns, stage.width, margin + (columns > rows ? slide : 0)),
    top: placeOnAxis(dy, rows, stage.height, margin + (rows > columns ? slide : 0)),
  };
}

// The box's start (left or top, in cells) on one axis: behind a positive
// heading, before a negative one's far edge, or centred without one; kept
// on the grid.
function placeOnAxis(
  direction: number,
  gridSize: number,
  size: number,
  gap: number,
) {
  const start = direction > 0
    ? gap
    : direction < 0
      ? gridSize - gap - size
      : Math.floor((gridSize - size) / 2);

  return Math.max(0, Math.min(gridSize - size, start));
}

// Every rotation and reflection that fits, with room for the trailing
// margin; an orthogonal heading travels along the grid's long side when it
// can.
function getFittingStages(
  id: SpecimenId,
  gridMetrics: SpecimenBoard['gridMetrics'],
): SpecimenStage[] {
  const specimen = getSpecimen(id);
  const definition = getPatternDefinition(specimen.patternId);
  const heading = getStagingHeading(specimen.staging);
  const margin = specimen.staging.kind === 'trailing-edge'
    ? RANDOMIZER_CONFIG['2d'].specimens.minimumEdgeMargin
    : 0;
  const { columns, rows } = gridMetrics;
  const stages = D4_TRANSFORMS.map((transform) => {
    const swapsAxes = transform.rotation % 2 === 1;

    return {
      heading: transformHeading(heading, transform),
      height: swapsAxes ? definition.width : definition.height,
      transform,
      width: swapsAxes ? definition.height : definition.width,
    };
  }).filter((stage) =>
    stage.width + (stage.heading[0] === 0 ? 0 : margin) <= columns
    && stage.height + (stage.heading[1] === 0 ? 0 : margin) <= rows);
  const alongLongSide = stages.filter((stage) =>
    isAlongLongSide(stage.heading, columns, rows));

  return alongLongSide.length > 0 ? alongLongSide : stages;
}

// A centred specimen's growth axis counts as an orthogonal heading, so it
// runs along the long side as a traveller's does.
function getStagingHeading(staging: SpecimenStaging): SpecimenHeading {
  if (staging.kind === 'trailing-edge') {
    return staging.heading;
  }

  return staging.axis === 'x' ? [1, 0] : staging.axis === 'y' ? [0, 1] : STILL;
}

// Orthogonal headings on a grid with a long side should travel along it;
// diagonal and still specimens, and square grids, take any.
function isAlongLongSide(
  [dx, dy]: SpecimenHeading,
  columns: number,
  rows: number,
) {
  if ((dx === 0) === (dy === 0)) {
    return true;
  }

  return columns === rows
    || (columns > rows ? dx !== 0 : dy !== 0);
}

// Transforms run in the pattern file's space (fixedPattern.ts): reflect
// left-right first, then rotate clockwise (x right, y down) by quarter turns.
function transformHeading(
  [dx, dy]: SpecimenHeading,
  transform: PatternTransform,
): SpecimenHeading {
  let heading: SpecimenHeading = transform.reflected ? [flip(dx), dy] : [dx, dy];

  for (let turn = 0; turn < transform.rotation; turn += 1) {
    heading = [flip(heading[1]), heading[0]];
  }

  return heading;
}

function flip(value: -1 | 0 | 1): -1 | 0 | 1 {
  return value === 0 ? 0 : value === 1 ? -1 : 1;
}
