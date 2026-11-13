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

Seed adapters own focus subsets (Maze, Bloom, Volume Structured) and lock
targets. Resolve variant/pattern/source fallback pools before weighting. A
nonempty all-zero pool is a configuration error, including for locked
patterns; never relax a target or expand focus eligibility to recover.
Fixed/image retention, region clamping, parameter mutation/stabilization, and
application remain in their owners. Per-call `mutationChance` overrides
remain supported.

Variant is tied to Mode in both instruments ([lockPolicy.ts](lockPolicy.ts) and
its Volume twin): locking Variant also locks Mode at once, and unlocking Mode
also unlocks Variant. With Image or Fixed seeds, or a pattern without variants,
a Variant lock therefore keeps the current seed source or pattern from the
next roll; the Randomizer screen's Variant note says so.

## Global focus

A global roll reads only the Focus, Prefer curated rules, and the locks; Force
Randomize is the same roll with every lock treated as off, leaving the locks
set. A section roll (Rule, Seed, or Visual, from a section header or the
toolbar) is the same roll limited to that section: it runs even when that
section is locked but keeps its field locks. Rule Randomize, Visual style,
Tonal style, and layer Styles steer only their own shuffle buttons; to keep
something through a global or section roll, lock it. Random is the broad roll.
Other focuses shape every unlocked section toward one family of behaviour
without bypassing locks, retained fixed/image seeds, or the current region
on/off state. 2D offers Random, Maze, and Bloom; Volume offers Random and
Structured. A later Any will pick among the other focuses. Focus-keyed config
records need an entry for every focus of their instrument.

Focus rule rolls respect the action's locks, pick or keep the neighbourhood,
then find that focus's eligible anchors there. A free neighbourhood is drawn
from that focus's `rule.neighborhoodWeights`; a kept one is used as is, even
one the focus gives zero weight. Prefer curated rules (on by default,
persisted per instrument) applies an exact eligible preset whenever
one exists and the focus's procedural profile otherwise, so Variations are
skipped. With it off, the roll picks Curated, Variation, or Procedural from
that focus's `rule.sourceWeights`, and a source without an eligible anchor
drops out. Either way catalogue coverage cannot skew neighbourhood choice, and
a locked neighbourhood always gets a rule, though small curated pools may
repeat. Every focus needs a nonzero Procedural weight. Random's weights are
also the mix for Any rule shuffles.

- **Maze (2D):** Curated and Variation anchors come from presets tagged
  `maze` (Maze, Mazectric, Maze with Mice, B2/S2345, all Moore 8);
  Procedural uses only the `maze` profile. Free neighbourhoods favour Moore 8
  and skip Moore 24, whose maze rules dissolve or turn to speckle; a kept
  Moore 24 still gets a maze-profile rule. Seeds are presets that grow
  irregular corridors (noise, spokes, rings, ellipses, diamond frames, coarse
  tiles); straight lines, rectangles, and fine lattices print stripes or grids
  instead. No organic region layouts. Visuals: see Growth visuals below.
- **Structured (Volume):** geometric seed subset,
  balanced/sparse-geometry/crystal/filament procedural profiles, age-led
  compositions with short unlooped age.
- **Bloom (2D):** Curated and Variation anchors come from presets tagged
  `blooming` (Life without Death family, H-trees, Coral, Ulam-Warburton,
  and similar growth rules); Procedural uses the `bloom` profile and is the
  only source where no preset is tagged. The seed is a small centred square of
  compact presets, or a single cell when every active rule births from one
  neighbour and seed mode, region, and inversion are free. Radial region
  layouts are weighted up when regions are on.
- **Growth visuals (Bloom and Maze):** both grow out and then mostly hold
  still, so age records when each cell was born. They share age-led
  composition weights and visual style weights that favour styles built to
  loop age (Cycle, Loop/Fade, Plasma's Swim-loop; Pulse and Loop/Fade for
  lineage colours), so about three in four rolls keep rings moving over the
  finished pattern; the rest are long unlooped sweeps behind the growing
  edge. The chosen style keeps its own loop and lengths.

## Rules and regions

[Rule generation](../../simulation/rules/README.md) selects neighbourhood ->
state family -> preset after eligibility filtering. State-count bands and
domain-specific mutation stay Rule-owned. Volume variation-profile weights are
independent of procedural weights.

With 2D regions enabled, global randomization independently generates both
unlocked rules from the Focus and curated preference; Region B has a separate
lock and a short retry when it exactly matches A. Rule-section randomization
targets A. The layout lock protects the whole selector. Layout rolls preserve
inversion; Maze excludes organic layouts. Position distributions and
other region parameters belong to [regionRandomizer.ts](regionRandomizer.ts).

## Visuals and ownership

[Visual generators](../../visual/README.md) own colors and family context.
Composition eligibility filters out unavailable C2 Refractory recipes before
weighting. Composition/Onset/timing locks retain their separate boundaries;
explicit styles and Active visual style retain their bypasses.

Global and section rolls pick the visual style (and, with lineage colours,
the tonal style) from their focus's `familyStrategyWeights` and
`tonal.styleWeights`; the style generates its own timing. Visual style and
Tonal style shuffles use Random's weights for 'any'.

Rolled Age and Trails lengths are written for a reference grid
(`visual.phaseLengthScale`, √(columns × rows) = 500). Growth fronts and moving
shapes cover a fixed number of cells per step, so every 2D roll that sets a
length (global, section, family, Age/Trails/Tonal shuffles) multiplies it by
one scale rolled from the current grid in
[phaseLengthScale.ts](../../visual/phaseLengthScale.ts): usually the full
grid-to-reference ratio, sometimes (`finerChance`) a smaller one down to
unscaled, for finer detail. Grids at or below the reference, and Volume, stay
unscaled; results stay within 1–4096. The scale applies before Refractory
gradients read the Trails length, and only at roll time: resizing the grid
keeps current lengths, and snapshots, presets, and startup visuals keep
theirs. The shared visual helpers require the scale, so a new 2D roll cannot
skip it; Volume passes 1.

Configuration is developer-facing static data, excluded from store, snapshot,
generation context, persistence, and UI. Locks, fallbacks, and generation stay
in their domain modules. Local color texture, gradient distribution/topology,
minor mutation branches, and geometry stay beside their algorithms. Startup
profile selection is separate from runtime tuning.
