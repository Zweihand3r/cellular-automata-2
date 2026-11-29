import {
  RANDOMIZER_CONFIG,
  type RegionLayoutRanges,
} from '../../constants/randomizerConfig';
import {
  createRuleSplitAnalyticAreaSelector,
  createRuleSplitAnalyticBandSelector,
  createRuleSplitAnalyticBandsSelector,
  createRuleSplitAnalyticCracksSelector,
  createRuleSplitAnalyticClusteredNoiseSelector,
  createRuleSplitAnalyticLineSelector,
  createRuleSplitAnalyticMarbleSelector,
  createRuleSplitAnalyticRingsSelector,
  createRuleSplitAnalyticSpokesSelector,
  createRuleSplitAnalyticWaveSelector,
  type RuleSplitPatternAspect,
  type RuleSplitSelector,
} from '../../simulation/rules/ruleSplit';
import type { MandalaShape } from '../../constants/mandalaRulePairs';
import {
  pickWeightedKey,
  type RandomSource,
} from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type { InstrumentRandomizerFocus } from './randomizerTypes';
import { getRegionPairRingShapes } from './regionPairings';
import type { RegionPairingId } from './randomizerStrategyTypes';

const REGION_RANDOMIZER_CONFIG = RANDOMIZER_CONFIG['2d'].region;
const MINIMUM_POSITION_OFFSET = 0.05;

export function createRandomRegionLayoutPatch(
  state: InstrumentState,
  focus: InstrumentRandomizerFocus,
  random: RandomSource = Math.random,
): Partial<InstrumentState> {
  return {
    ruleSplit: {
      ...state.ruleSplit,
      selector: createRandomRegionSelector(
        state.ruleSplit.selector,
        focus,
        {
          columns: state.gridMetrics.columns,
          rows: state.gridMetrics.rows,
        },
        random,
      ),
    },
  };
}

// Regions rolls draw their pairing's layout, never inverted, so Region A is
// the pairing's inside: Corona's centred circle, Rivers' cracks
// (`regionPairing.rivers`). Rules roll first, so Mandala's rings or bands
// take a shape the board's rule pair crosses.
export function createRegionPairingLayoutPatch(
  state: InstrumentState,
  pairing: RegionPairingId,
  random: RandomSource = Math.random,
): Partial<InstrumentState> {
  return {
    ruleSplit: {
      ...state.ruleSplit,
      selector: createRegionPairingSelector(
        pairing,
        { columns: state.gridMetrics.columns, rows: state.gridMetrics.rows },
        random,
        getRegionPairRingShapes(pairing, state),
      ),
    },
  };
}

function createRegionPairingSelector(
  pairing: RegionPairingId,
  dimensions: { columns: number; rows: number },
  random: RandomSource,
  mandalaShapes?: readonly MandalaShape[],
): RuleSplitSelector {
  switch (pairing) {
    case 'corona': {
      const size = createRandomAreaSize(dimensions, 'regions', random);

      return createRuleSplitAnalyticAreaSelector({
        centerX: 0.5,
        centerY: 0.5,
        height: size.height,
        inverted: false,
        layout: 'ellipse',
        width: size.width,
      });
    }
    case 'rivers': {
      const rivers = RANDOMIZER_CONFIG['2d'].regionPairing.rivers;

      return createRuleSplitAnalyticCracksSelector({
        aspect: 'equal',
        inverted: false,
        irregularity: randomFloat(...rivers.crackIrregularityRange, random),
        scale: randomFloat(...rivers.crackScaleRange, random),
        seedValue: randomInteger(0, 9999, random),
        thickness: randomFloat(...rivers.crackThicknessRange, random),
      });
    }
    case 'coast': {
      const coast = RANDOMIZER_CONFIG['2d'].regionPairing.coast;

      // Region A, the land, is the drawn islands or one side of the coast.
      if (random() < coast.islandChance) {
        return createRuleSplitAnalyticClusteredNoiseSelector({
          aspect: 'equal',
          density: randomFloat(...coast.islandDensityRange, random),
          detail: randomFloat(...coast.islandDetailRange, random),
          inverted: false,
          scale: randomFloat(...coast.islandScaleRange, random),
          seedValue: randomInteger(0, 9999, random),
        });
      }

      const shapes = coast.coastWaveShapes;
      const shape = shapes[pickWeightedKey(
        {
          sharp: shapes.sharp.weight,
          long: shapes.long.weight,
          gentle: shapes.gentle.weight,
        },
        undefined,
        random,
      )];

      const [amplitudeMin, amplitudeMax] = shape.amplitudeRange;
      const [wavelengthMin, wavelengthMax] = shape.wavelengthRange;

      return createRuleSplitAnalyticWaveSelector({
        amplitude: randomFloat(amplitudeMin, amplitudeMax, random),
        angleDegrees: randomInteger(0, 180, random),
        aspect: 'equal',
        inverted: false,
        phaseDegrees: randomInteger(0, 359, random),
        position: randomFloat(...coast.coastPositionRange, random),
        unevenness: randomFloat(...coast.coastUnevennessRange, random),
        wavelength: randomFloat(wavelengthMin, wavelengthMax, random),
      });
    }
    case 'mandala': {
      const mandala = RANDOMIZER_CONFIG['2d'].regionPairing.mandala;
      const shape = pickWeightedKey(mandala.shapeWeights, mandalaShapes, random);
      // Centred, unshifted, half-and-half rings or bands at Equal aspect:
      // Region A at the centre holds the seed, and the repeats are exactly
      // as symmetric as the picture growing through them.
      const shared = {
        aspect: 'equal',
        centerX: 0.5,
        centerY: 0.5,
        inverted: false,
        phaseDegrees: 0,
        spacing: randomFloat(...mandala.spacingRange, random),
        thickness: 0.5,
      } as const;

      return shape === 'horizontal-bands' || shape === 'vertical-bands'
        ? createRuleSplitAnalyticBandsSelector({
            ...shared,
            angleDegrees: shape === 'horizontal-bands' ? 0 : 90,
          })
        : createRuleSplitAnalyticRingsSelector({ ...shared, shape });
    }
    case 'mirror': {
      const mirror = RANDOMIZER_CONFIG['2d'].regionPairing.mirror;
      const angleDegrees = randomInteger(0, 180, random);
      const position = randomFloat(...mirror.positionRange, random);

      // Region A, the rule's side, is one side of a line or a wave.
      return random() < mirror.lineChance
        ? createRuleSplitAnalyticLineSelector({
            angleDegrees,
            inverted: false,
            position,
          })
        : createRuleSplitAnalyticWaveSelector({
            amplitude: randomFloat(...mirror.waveAmplitudeRange, random),
            angleDegrees,
            aspect: 'equal',
            inverted: false,
            phaseDegrees: randomInteger(0, 359, random),
            position,
            unevenness: randomFloat(...mirror.waveUnevennessRange, random),
            wavelength: randomFloat(...mirror.wavelengthRange, random),
          });
    }
  }
}

function createRandomRegionSelector(
  currentSelector: RuleSplitSelector,
  focus: InstrumentRandomizerFocus,
  dimensions: { columns: number; rows: number },
  random: RandomSource = Math.random,
): RuleSplitSelector {
  const layout = pickWeightedKey(
    REGION_RANDOMIZER_CONFIG.layoutWeights[focus],
    undefined,
    random,
  );
  // Corona puts its bloom rule inside the drawn ellipse (Region A).
  const inverted = focus === 'regions' ? false : currentSelector.inverted;
  // A focus's narrower ranges (`region.layoutRanges`); the rest are general.
  const layoutRanges: Partial<
    Record<InstrumentRandomizerFocus, RegionLayoutRanges>
  > = REGION_RANDOMIZER_CONFIG.layoutRanges;
  const ranges: RegionLayoutRanges = layoutRanges[focus] ?? {};
  const rollAngle = () => ranges.axisAngles
    ? ranges.axisAngles[randomInteger(0, ranges.axisAngles.length - 1, random)]
    : randomInteger(0, 180, random);

  switch (layout) {
    case 'line':
      return createRuleSplitAnalyticLineSelector({
        angleDegrees: randomInteger(0, 180, random),
        inverted,
        position: createRandomPosition(0.4, focus, random),
      });
    case 'band':
      return createRuleSplitAnalyticBandSelector({
        angleDegrees: rollAngle(),
        inverted,
        position: createRandomPosition(0.3, focus, random),
        width: randomFloat(0.12, 0.55, random),
      });
    case 'wave':
      return createRuleSplitAnalyticWaveSelector({
        amplitude: randomFloat(0.08, 0.38, random),
        angleDegrees: randomInteger(0, 180, random),
        aspect: createRandomPatternAspect(focus, random),
        inverted,
        phaseDegrees: randomInteger(0, 359, random),
        position: createRandomPosition(0.25, focus, random),
        // A plain sine reads as artificial, so rolls lean uneven.
        unevenness: randomFloat(0.4, 1, random),
        wavelength: randomFloat(0.12, 0.65, random),
      });
    case 'ellipse':
    case 'rectangle':
    case 'diamond': {
      const center = createRandomCenter(focus, random);
      const size = createRandomAreaSize(dimensions, focus, random);

      return createRuleSplitAnalyticAreaSelector({
        ...center,
        height: size.height,
        inverted,
        layout,
        width: size.width,
      });
    }
    case 'rings': {
      const center = createRandomCenter(focus, random);

      return createRuleSplitAnalyticRingsSelector({
        ...center,
        aspect: createRandomPatternAspect(focus, random),
        inverted,
        phaseDegrees: randomInteger(0, 359, random),
        spacing: randomFloat(0.08, 0.35, random),
        thickness: randomFloat(0.25, 0.7, random),
      });
    }
    case 'bands': {
      const center = createRandomCenter(focus, random);

      return createRuleSplitAnalyticBandsSelector({
        ...center,
        angleDegrees: rollAngle(),
        aspect: createRandomPatternAspect(focus, random),
        inverted,
        phaseDegrees: randomInteger(0, 359, random),
        spacing: randomFloat(0.08, 0.35, random),
        thickness: randomFloat(0.25, 0.7, random),
      });
    }
    case 'spokes': {
      const center = createRandomCenter(focus, random);

      if (ranges.mirroredSpokes) {
        // An even count, no twist, and a rotation of whole half-wedges
        // (180°/count) put wedge edges on both axes or midway between them,
        // so the wedges mirror across both axes.
        const count = 2 * randomInteger(2, 9, random);

        return createRuleSplitAnalyticSpokesSelector({
          ...center,
          aspect: createRandomPatternAspect(focus, random),
          count,
          inverted,
          rotationDegrees:
            randomInteger(0, 2 * count - 1, random) * 180 / count,
          thickness: randomFloat(0.2, 0.65, random),
          twist: 0,
        });
      }

      const twisted = random() < 0.5;

      return createRuleSplitAnalyticSpokesSelector({
        ...center,
        aspect: createRandomPatternAspect(focus, random),
        count: twisted
          ? randomInteger(1, 6, random)
          : randomInteger(3, 18, random),
        inverted,
        rotationDegrees: randomInteger(0, 359, random),
        thickness: randomFloat(0.2, 0.65, random),
        twist: twisted ? createRandomSignedMagnitude(0.75, 4.5, random) : 0,
      });
    }
    case 'clustered-noise':
      return createRuleSplitAnalyticClusteredNoiseSelector({
        aspect: createRandomPatternAspect(focus, random),
        density: randomFloat(0.32, 0.68, random),
        detail: randomFloat(0.25, 0.85, random),
        inverted,
        scale: randomFloat(0.08, 0.45, random),
        seedValue: randomInteger(0, 9999, random),
      });
    case 'marble':
      return createRuleSplitAnalyticMarbleSelector({
        aspect: createRandomPatternAspect(focus, random),
        density: randomFloat(0.35, 0.65, random),
        detail: randomFloat(0.3, 0.9, random),
        inverted,
        scale: randomFloat(0.08, 0.35, random),
        seedValue: randomInteger(0, 9999, random),
        warp: randomFloat(0.35, 0.9, random),
      });
    case 'cracks':
      return createRuleSplitAnalyticCracksSelector({
        aspect: createRandomPatternAspect(focus, random),
        irregularity: randomFloat(0.45, 0.95, random),
        inverted,
        scale: randomFloat(0.08, 0.4, random),
        seedValue: randomInteger(0, 9999, random),
        thickness: randomFloat(0.03, 0.16, random),
      });
    default:
      return unreachableLayout(layout);
  }
}

function createRandomPosition(
  maximumOffset: number,
  focus: InstrumentRandomizerFocus,
  random: RandomSource,
) {
  return random() < REGION_RANDOMIZER_CONFIG.centeredLayoutChance[focus]
    ? 0
    : createRandomSignedMagnitude(
      MINIMUM_POSITION_OFFSET,
      maximumOffset,
      random,
    );
}

function createRandomCenter(
  focus: InstrumentRandomizerFocus,
  random: RandomSource,
) {
  if (random() < REGION_RANDOMIZER_CONFIG.centeredLayoutChance[focus]) {
    return { centerX: 0.5, centerY: 0.5 };
  }

  const angle = randomFloat(0, Math.PI * 2, random);
  const distance = randomFloat(MINIMUM_POSITION_OFFSET, 0.2, random);

  return {
    centerX: 0.5 + Math.cos(angle) * distance,
    centerY: 0.5 + Math.sin(angle) * distance,
  };
}

function createRandomPatternAspect(
  focus: InstrumentRandomizerFocus,
  random: RandomSource,
): RuleSplitPatternAspect {
  return random() < REGION_RANDOMIZER_CONFIG.equalAspectChance[focus]
    ? 'equal'
    : 'fit';
}

function createRandomAreaSize(
  dimensions: { columns: number; rows: number },
  focus: InstrumentRandomizerFocus,
  random: RandomSource,
) {
  if (random() >= REGION_RANDOMIZER_CONFIG.equalAreaChance[focus]) {
    return {
      height: randomFloat(0.28, 0.85, random),
      width: randomFloat(0.28, 0.85, random),
    };
  }

  const columns = normalizeDimension(dimensions.columns);
  const rows = normalizeDimension(dimensions.rows);
  const [minimumSide, maximumSide] =
    REGION_RANDOMIZER_CONFIG.equalAreaSideRange[focus];
  const cellSpan = Math.min(columns, rows)
    * randomFloat(minimumSide, maximumSide, random);

  return {
    height: cellSpan / rows,
    width: cellSpan / columns,
  };
}

function createRandomSignedMagnitude(
  minimum: number,
  maximum: number,
  random: RandomSource,
) {
  const magnitude = randomFloat(minimum, maximum, random);

  return random() < 0.5 ? -magnitude : magnitude;
}

function randomFloat(
  minimum: number,
  maximum: number,
  random: RandomSource,
) {
  return minimum + (maximum - minimum) * normalizedRandom(random);
}

function randomInteger(
  minimum: number,
  maximum: number,
  random: RandomSource,
) {
  return Math.floor(
    randomFloat(minimum, maximum + 1, random),
  );
}

function normalizedRandom(random: RandomSource) {
  return Math.max(0, Math.min(1 - Number.EPSILON, random()));
}

function normalizeDimension(value: number) {
  return Number.isFinite(value) ? Math.max(1, value) : 1;
}

function unreachableLayout(layout: never): never {
  throw new Error(`Unsupported randomized region layout: ${String(layout)}`);
}
