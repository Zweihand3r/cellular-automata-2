# Randomizer ownership and tuning

These modules compose 2D state patches. [volumeRandomizer](../volumeRandomizer/)
owns Volume patches and shares pure visual/selection helpers. Shared roll paths
receive an explicit instrument ID, independent of active UI state.

## Configuration and selection

Major named weights/chances live in
[randomizerConfig.ts](../../constants/randomizerConfig.ts).
`RANDOMIZER_CONFIG['2d']` and `['3d']` are independent; 3d means Volume.
Complete records are checked against their domain's ID union, so new strategies,
compositions, archetypes, profiles, or patterns need an explicit weight decision,
including zero for exclusions.

Weights are relative; chances are probabilities in [0,1].
[pickWeighted/pickWeightedKey](../../utilities/randomUtils.ts) reject negative,
non-finite, and empty/zero-total eligible pools; zero-weight options cannot win.
Callers own candidate order and eligibility. Filter first, then select from the
final pool. A bad pool must not silently broaden scope or bypass a lock.

Use `pickWeightedKey(weights, eligibleIds?, random?)` for named choices and
`pickWeighted([{ value, weight }, ...], random?)` for resolved values.
The optional random source defaults to Math.random. Numeric boundary handling
belongs to that shared utility.

## Seed weights and locks

`seed.presetWeightByPattern` weights each eligible preset in a pattern family.
A family with N presets of weight W has total weight N × W; this is not a fixed
marginal family share. Adding a preset changes its effective probability.

Seed adapters own focus subsets (Structured, Bloom) and lock targets. Resolve
variant/pattern/source fallback pools before weighting. A nonempty all-zero
pool is a configuration error, including for locked patterns; never relax a
target or expand focus eligibility to recover. Fixed/image retention,
region clamping, parameter mutation/stabilization, and application remain in
their owners. Per-call `mutationChance` overrides remain supported.

## Global focus

Global rolls take the instrument strategy labelled Focus; section rolls use
Random. Random is the broad roll. Other focuses shape every unlocked section
toward one family of behaviour without bypassing locks, retained fixed/image
seeds, or the current region on/off state. 2D offers Random, Structured, and
Bloom; Volume offers Random and Structured. A later Any will pick among the
other focuses. Focus-keyed config records need an entry for every focus of
their instrument.

- **Structured:** geometric seed subset, balanced/maze/sparse-geometry
  procedural profiles, no organic region layouts, age-led compositions with
  short unlooped age.
- **Bloom (2D):** Curated and Variation anchors come from presets tagged
  `blooming` (Life without Death family, H-trees, Coral, Ulam-Warburton,
  and similar growth rules); Procedural uses the `bloom` profile. A locked
  neighbourhood without blooming presets leaves Curated/Variations unchanged,
  while Any falls back to Procedural. The seed is a small centred square of
  compact presets, or a single cell when every active rule births from one
  neighbour and seed mode, region, and inversion are free. Visuals favour age:
  short looped age draws growth rings, long unlooped age a gradient behind the
  growing edge. Radial region layouts are weighted up when regions are on.

## Rules and regions

[Rule generation](../../simulation/rules/README.md) selects neighbourhood ->
state family -> preset after eligibility filtering. State-count bands and
domain-specific mutation stay Rule-owned. Volume variation-profile weights are
independent of procedural weights.

With 2D regions enabled, global randomization independently generates both
unlocked rules from the shared Rule strategy; Region B has a separate lock and
a short retry when it exactly matches A. Rule-section randomization targets A.
The layout lock protects the whole selector. Layout rolls preserve inversion;
Structured excludes organic layouts. Position distributions and other region
parameters belong to [regionRandomizer.ts](regionRandomizer.ts).

## Visuals and ownership

[Visual generators](../../visual/README.md) own colors and family context.
Composition eligibility filters out unavailable C2 Refractory recipes before
weighting. Composition/Onset/timing locks retain their separate boundaries;
explicit styles and Active visual style retain their bypasses.

Configuration is developer-facing static data, excluded from store, snapshot,
generation context, persistence, and UI. Locks, fallbacks, and generation stay
in their domain modules. Local color texture, gradient distribution/topology,
minor mutation branches, and geometry stay beside their algorithms. Startup
profile selection is separate from runtime tuning.
