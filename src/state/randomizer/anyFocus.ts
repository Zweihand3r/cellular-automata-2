import {
  pickWeightedKey,
  type RandomSource,
  type Weights,
} from '../../utilities/randomUtils';
import type { RandomizerFocusGroup } from './randomizerStrategyTypes';

// Any draws from Random alone and from each focus group.
export type AnyFocusPool = 'random' | RandomizerFocusGroup;

// Any's fixed shares, shared by 2D and Volume: each pool's weight is split
// evenly over its focuses (an empty pool adds nothing), then multiplied by
// the focus's entry in `focusScales` (1 when absent). Focuses that
// `isEligible` rejects then drop out, so the rest keep their odds relative to
// each other. Callers keep Random eligible, so a focus is always picked.
export function pickAnyFocusFromPools<TFocus extends string>(
  pools: Readonly<Record<AnyFocusPool, readonly TFocus[]>>,
  poolWeights: Weights<AnyFocusPool>,
  isEligible: (focus: TFocus) => boolean = () => true,
  focusScales?: Readonly<Partial<Record<TFocus, number>>>,
  random: RandomSource = Math.random,
): TFocus {
  const shares = {} as Record<TFocus, number>;

  for (const pool of Object.keys(pools) as AnyFocusPool[]) {
    for (const focus of pools[pool]) {
      shares[focus] = poolWeights[pool] / pools[pool].length
        * (focusScales?.[focus] ?? 1);
    }
  }

  return pickWeightedKey(
    shares,
    (Object.keys(shares) as TFocus[]).filter(isEligible),
    random,
  );
}
