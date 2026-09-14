# Randomizer ownership and tuning

Major named roll weights and chances live in
[`src/constants/randomizerConfig.ts`](../../constants/randomizerConfig.ts).
`RANDOMIZER_CONFIG['2d']` and `RANDOMIZER_CONFIG['3d']` are independent tuning
entries; `3d` means Volume. Their initial shared values deliberately match.
Each complete weight record is checked against its owning domain's ID union.
A new composition, strategy, archetype, profile, pattern, or age-stamp mode
therefore requires an explicit weight decision, including zero where excluded.

Weights are relative: 2:3 and 20:30 have the same distribution. Chance fields
are probabilities in [0, 1]. The shared `pickWeighted` utility rejects negative
or non-finite weights and empty/zero-total eligible pools. Zero-weight options
cannot be selected. `pickWeightedKey` adapts named records to that same core.
Callers retain eligibility filtering and candidate order; normalize the final
eligible pool, never a larger pool before filtering. No unrelated fallback is
provided by the selection utility.

Use `pickWeightedKey(weights, eligibleIds?, random?)` for named choices and
`pickWeighted([{ value, weight }, ...], random?)` for resolved objects. The
optional random source defaults to `Math.random`. Selection uses strict
cumulative boundaries, skips zero weights, and guards the upper endpoint with
the last positive eligible choice. This corrects the old selectors' exact
boundary and invalid-pool fallbacks; ordinary initial probabilities stay the
same. Weights are rescaled if their total overflows or is subnormal, avoiding
distorted intervals at either numeric extreme.

Tune the literal record in the configuration file. For example, changing
`RANDOMIZER_CONFIG['3d'].rule.sourceWeights` to weights 4:2:1 changes Volume's
mixed-source proportions without affecting 2D or explicit source modes.
Composition records apply after local C2 Refractory filtering, so their
conditional probabilities can differ from the unfiltered proportions.

## Seed weights

`seed.presetWeightByPattern` supplies the weight of each eligible preset in a
pattern family. Initial values of 1 preserve uniform preset selection and its
catalog-size bias. For example, 2D Any has 11 Lattice presets out of 33, so its
initial Lattice probability is 11/33. Setting Lattice to 2 doubles each eligible
Lattice preset's weight; it does not give the family a fixed marginal share.

| Instrument/focus | Noise | Lines/Planes | Lattice | Shape | Total presets |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2D Any | 6 | 7 | 11 | 9 | 33 |
| 2D Structured | 0 | 4 | 10 | 2 | 16 |
| Volume Any | 6 | 8 | 6 | 9 | 29 |
| Volume Structured | 0 | 6 | 6 | 2 | 14 |

These are current catalog counts, not another set of configuration weights.
A family with N eligible presets of weight W has total weight N * W. Adding
a preset changes that family's effective share under this preserved policy.

Seed adapters own Structured subsets and lock targets. Preset randomizers
resolve parameters and choose the existing variant/pattern/source fallback
pool before applying weights. A nonempty final pool with only zero weights
is a configuration error, even for a locked pattern; it never relaxes a target
or expands a Structured subset. Fixed/image retention, region clamping,
parameter mutation/stabilization, and seed application stay in their owners.
The optional per-call `mutationChance` override remains supported.

## Runtime boundaries

These modules compose 2D state patches. `../volumeRandomizer` owns Volume
patches and shares the pure visual and selection helpers. Shared roll paths
receive an explicit instrument ID; they never infer it from active UI state.
Explicit styles and Active visual style retain their existing bypasses.

Rule catalog selection stays neighborhood -> state family -> preset after
eligibility filtering. State-count band ranges and integer generation remain
Rule-owned. Volume variation-profile weights are independent of procedural
profile weights; research mappings remain in the Rule subsystem.

The configuration is developer-facing static data, never store, generation
context, snapshot, persistence, or UI data. Locks, eligibility, and actual
generation remain in their owning subsystems. Local color texture, gradient
distribution, topology, parameter jitter, minor mutation branches, and region
geometry remain beside the algorithms they define. Startup visual selection
is separate from runtime randomizer tuning.
