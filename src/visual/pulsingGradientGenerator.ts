import {
  MAX_AGE_GRADIENT_STOPS,
  type AgeGradientStop,
} from '../constants/visualPresets';
import { choose, randomInteger, rollChance } from '../utilities/randomUtils';

export const PULSING_GRADIENT_TOPOLOGIES = [
  'banded',
  'sweep',
  'hybrid',
] as const;

export type PulsingGradientTopology =
  (typeof PULSING_GRADIENT_TOPOLOGIES)[number];

export type CreatePulsingGradientStopsOptions = {
  backgroundColor: string;
  createAccentColor: (index: number, count: number) => string;
  topology: PulsingGradientTopology;
};

export type CreatePulsingGradientStopsFromColorsOptions = {
  accentColors: readonly string[];
  backgroundColor: string;
  topology: PulsingGradientTopology;
};

type PulsingGradientPlan = {
  accentCount: number;
  runCount: number;
};

const PULSING_GRADIENT_SOFT_STOP_CAP = 8;
const EXTENDED_STOP_COUNT_CHANCE = 0.12;
const MIN_REGULAR_STOP_COUNT = 5;
const MIN_EXTENDED_STOP_COUNT = PULSING_GRADIENT_SOFT_STOP_CAP + 1;
const MIN_POSITION_GAP = 3;

export function createPulsingGradientStops({
  backgroundColor,
  createAccentColor,
  topology,
}: CreatePulsingGradientStopsOptions): AgeGradientStop[] {
  const useExtendedStopBudget =
    MAX_AGE_GRADIENT_STOPS > PULSING_GRADIENT_SOFT_STOP_CAP
    && rollChance(EXTENDED_STOP_COUNT_CHANCE);
  const maximumStopCount = useExtendedStopBudget
    ? MAX_AGE_GRADIENT_STOPS
    : Math.min(PULSING_GRADIENT_SOFT_STOP_CAP, MAX_AGE_GRADIENT_STOPS);
  const minimumStopCount = useExtendedStopBudget
    ? MIN_EXTENDED_STOP_COUNT
    : Math.min(MIN_REGULAR_STOP_COUNT, maximumStopCount);
  const plan = choose(
    createPulsingGradientPlans(
      topology,
      minimumStopCount,
      maximumStopCount,
    ),
  );
  const accentColors = Array.from(
    { length: plan.accentCount },
    (_, index) => createAccentColor(index, plan.accentCount),
  );
  const colors = createPulsingGradientColors(
    backgroundColor,
    accentColors,
    createRunLengths(plan.accentCount, plan.runCount),
  );
  const positions = createRandomStopPositions(colors.length);

  return colors.map((color, index) => ({
    color,
    position: positions[index] ?? 100,
  }));
}

export function createPulsingGradientStopsFromColors({
  accentColors,
  backgroundColor,
  topology,
}: CreatePulsingGradientStopsFromColorsOptions): AgeGradientStop[] {
  const reusableAccentColors = accentColors
    .slice(0, Math.max(1, MAX_AGE_GRADIENT_STOPS - 2));
  const safeAccentColors = reusableAccentColors.length > 0
    ? reusableAccentColors
    : [backgroundColor];
  const requestedPlans = createPulsingGradientPlansForAvailableColors(
    topology,
    safeAccentColors.length,
  );
  const availablePlans = requestedPlans.length > 0
    ? requestedPlans
    : PULSING_GRADIENT_TOPOLOGIES.flatMap((candidateTopology) => (
        createPulsingGradientPlansForAvailableColors(
          candidateTopology,
          safeAccentColors.length,
        )
      ));
  const maximumAccentCount = Math.max(
    ...availablePlans.map((candidate) => candidate.accentCount),
  );
  const plan = choose(availablePlans.filter(
    (candidate) => candidate.accentCount === maximumAccentCount,
  ));
  const selectedAccentColors = safeAccentColors.slice(0, plan.accentCount);
  const colors = createPulsingGradientColors(
    backgroundColor,
    selectedAccentColors,
    createRunLengths(plan.accentCount, plan.runCount),
  );
  const positions = createRandomStopPositions(colors.length);

  return colors.map((color, index) => ({
    color,
    position: positions[index] ?? 100,
  }));
}

function createPulsingGradientPlans(
  topology: PulsingGradientTopology,
  minimumStopCount: number,
  maximumStopCount: number,
) {
  const plans: PulsingGradientPlan[] = [];

  for (let accentCount = 2; accentCount < maximumStopCount; accentCount += 1) {
    const possibleRunCounts = getPossibleRunCounts(topology, accentCount);

    for (const runCount of possibleRunCounts) {
      const stopCount = accentCount + runCount + 1;

      if (stopCount >= minimumStopCount && stopCount <= maximumStopCount) {
        plans.push({ accentCount, runCount });
      }
    }
  }

  return plans;
}

function createPulsingGradientPlansForAvailableColors(
  topology: PulsingGradientTopology,
  maximumAccentCount: number,
) {
  return Array.from(
    { length: maximumAccentCount },
    (_, index) => index + 1,
  ).flatMap((accentCount) => (
    getPossibleRunCounts(topology, accentCount)
      .map((runCount) => ({ accentCount, runCount }))
      .filter(({ runCount }) => (
        accentCount + runCount + 1 <= MAX_AGE_GRADIENT_STOPS
      ))
  ));
}

function getPossibleRunCounts(
  topology: PulsingGradientTopology,
  accentCount: number,
) {
  if (topology === 'sweep') {
    return accentCount >= 3 ? [1] : [];
  }

  if (topology === 'banded') {
    return [accentCount];
  }

  if (accentCount < 3) {
    return [];
  }

  return Array.from(
    { length: accentCount - 2 },
    (_, index) => index + 2,
  );
}

function createRunLengths(accentCount: number, runCount: number) {
  if (runCount === 1) {
    return [accentCount];
  }

  if (runCount === accentCount) {
    return Array.from({ length: accentCount }, () => 1);
  }

  const cutPoints = new Set<number>();

  while (cutPoints.size < runCount - 1) {
    cutPoints.add(randomInteger(1, accentCount - 1));
  }

  const boundaries = [0, ...Array.from(cutPoints).sort((left, right) => left - right), accentCount];

  return boundaries.slice(1).map((boundary, index) => (
    boundary - boundaries[index]
  ));
}

function createPulsingGradientColors(
  backgroundColor: string,
  accentColors: string[],
  runLengths: number[],
) {
  const colors = [backgroundColor];
  let accentIndex = 0;

  runLengths.forEach((runLength, runIndex) => {
    colors.push(...accentColors.slice(accentIndex, accentIndex + runLength));
    accentIndex += runLength;

    if (runIndex < runLengths.length - 1) {
      colors.push(backgroundColor);
    }
  });

  colors.push(backgroundColor);
  return colors;
}

function createRandomStopPositions(stopCount: number) {
  const intervalCount = stopCount - 1;
  const availableSlack = 100 - MIN_POSITION_GAP * intervalCount;
  const randomOffsets = Array.from(
    { length: stopCount - 2 },
    () => randomInteger(0, availableSlack),
  ).sort((left, right) => left - right);

  return [
    0,
    ...randomOffsets.map((offset, index) => (
      MIN_POSITION_GAP * (index + 1) + offset
    )),
    100,
  ];
}
