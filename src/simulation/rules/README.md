# Rules, neighbourhoods, and regions

This directory owns CPU rule models, validation, matching, neighbourhood masks,
and rule generation. GPU evolution is generated under
[shaders/rules](../shaders/rules/); [shared cell semantics](../README.md) apply
to both 2D and Volume.

## Identity and authoring

- [ruleCatalog.ts](ruleCatalog.ts) defines complete outer-totalistic B/S/C
  rules, provenance, naming origin, caution flags, and randomizer eligibility.
  A preset belongs to its exact neighbourhood and state count. Mutations must
  never retain a documented preset's identity.
- [ruleNeighborhood.ts](ruleNeighborhood.ts) owns the four standard 2D
  stencils and the editable subset of the range-two Moore box. Extended
  catalogue entries in [extendedRulePresets.ts](../../constants/extendedRulePresets.ts)
  apply exact custom masks. Match actual offsets as well as B/S/C when
  resolving arbitrary captured rules.
- [ruleNotation.ts](ruleNotation.ts) formats complete B/S/C.
  [ruleStateCount.ts](ruleStateCount.ts) owns C2..C256 normalization.
  Birth/survival edits preserve C; state-count edits preserve B/S.
  Catalogue/generator counts fit their neighbourhood. Runtime 2D masks may
  retain enabled counts above the current stencil's size when the stencil
  changes; those counts are unreachable. Captured pattern rules omit them.
- Standard preset data lives in
  [rulePresets.ts](../../constants/rulePresets.ts); native Volume rules and
  generators live under [volume/rules](../volume/rules/).
  [ruleSafety.ts](ruleSafety.ts) supplies behavior cautions. B0/strobing
  presets stay outside default curated pools. The flashing caution, warning,
  and safety pause cover only B0 without survival at the full neighbour
  count: with it, the field fills once and holds, as every opposite rule's
  does.
- [ruleOpposite.ts](ruleOpposite.ts) derives a binary rule's opposite, the
  same dynamics with alive and dead swapped (Life's is AntiLife), for the
  Mirror region pairing. Generations rules have none.

## Split rules

[ruleSplit.ts](ruleSplit.ts) defines Region B's complete transition and a
shared selector. Both regions use one state texture and one neighbourhood.
All living neighbours contribute to the same count; evaluate the selector for
the current cell to choose its B/S/C transition. Ordinary non-split shaders
must remain free of split logic. Directional coupling requires a dedicated
future variant rather than changing this shared-neighbour contract.

Before birth/survival evaluation, clamp a nonliving cell's stored R to its
current region's maximum refractory state. C2 therefore treats inherited
refractory state as empty. State-count mutations, display, height/sizing,
brush stamping, and previews must use the same regional interpretation.

`ruleSplit.enabled` is whether regions run; everything that simulates,
displays, or rolls reads it. `ruleSplitTemporarilyEnabled` marks regions
that run only for a full Regions-focus randomizer roll: the Enable regions
switch then shows off, with a note and a Keep them on button, and turning
the switch on or off, or the Pairing shuffle, ends the temporary state. The next full roll by another focus turns
temporary regions off. The flag is never true while regions are off, and
snapshots carry it as an additive top-level field.

Region B's composition (`regionBComposition`) either matches Region A's
layers or names its own Age/Refractory/Trails flags. It is display-only:
the simulation tracks age, trails, and refractory states in every cell
whatever is shown, so trail onset, lengths, and loops stay shared. Display
and 2.5D heights resolve each layer flag per cell
([regionLayers.ts](../shaders/regionLayers.ts)), and switch to their regional
variant when the state counts or the layers differ
(`getRegionalPresentationSelectorKind`); brush and state-count passes stay
regional only for state counts. Glow counts Region B's living colours too.

Selectors are analytic generated shader variants, including deterministic
organic layouts. Parameter edits change uniforms; layout kinds select cached
variants. Keep them texture-free. Pattern aspect is resolved from the current
grid and must agree across simulation, mutations, brush, and every projected
region outline. The shared implementation is
[ruleSplitSelector.ts](../shaders/ruleSplitSelector.ts), with wiring in
[ruleSplitConfiguration.ts](../engine/ruleSplitConfiguration.ts) and
[ruleSplitUniforms.ts](../engine/core/ruleSplitUniforms.ts).
[ruleSplitCracks.ts](ruleSplitCracks.ts) copies the cracks layout's distance
to the CPU (rounding each step to 32 bits, as the GPU does) so the
randomizer can place a seed inside a crack; change it with the shader's
cracks expression and hash, and pick cells well inside a crack, since a
last-bit difference can still move an edge cell.

The shape a layout draws is Region A and its surroundings are Region B: the
inside of an ellipse, rectangle, or diamond, the band, rings, bands, spokes,
noise clusters, marble veins, and crack lines. Their size, thickness, and density
parameters therefore measure Region A. Line and Wave divide the grid into two
sides with no drawn shape. Invert regions swaps either. Snapshots saved
before this convention keep version 20 by the user's choice and load with
Region A and B swapped on drawn-shape layouts.

Wave's Unevenness (0–1) mixes two shorter sine harmonics (0.58 and 0.31 of
the wavelength, each with its own phase) into the wave and rescales it so
Amplitude keeps its reach, giving an uneven shoreline with bays and
headlands for the cost of two sines; 0 keeps the plain sine.

Rings has a Shape: circles, squares, or diamonds, measuring distance from
the centre as a circle, the larger axis offset, or the sum of both. Bands
(under Repeating, beside Rings) repeat straight bands out from a centre line
through its centre point, at Line's angles (0° horizontal, 90° vertical),
measuring the distance from that line on both sides, so the centre band
straddles the centre like Rings' centre disc; Spacing, Thickness, Phase,
and Aspect work as in Rings. On cell centres (everything that reads regions
per cell) Rings and Bands measure from the centre in whole or half cells, so
mirrored cells, and at Equal aspect cells mirrored across a diagonal, always
land in the same region: a picture growing symmetrically from the centre
stays symmetric across the repeats (the Mandala pairing; Bands at 0° or 90°
only, and the uniform zeroes cos 90°'s floating-point residue so their
normal is exact). The outline overlay keeps continuous positions. This
equals the earlier pattern-delta formula without its rounding, which had put
a few cells of large grids on the wrong side (4 cells at 2560×1440 in a
float32 emulation).

Spokes includes signed Twist: zero gives straight wedges and nonzero values
give spirals. Count supports 1..32 arms; Thickness remains an angular duty
fraction. Twist measures pattern cycles per shorter grid side in Equal aspect
(per normalized grid coordinate in Fit). Rotation turns the entire pattern
counterclockwise in degrees, independently of spoke count. There is no separate
Spiral layout; layout rolls retain both straight spokes and 1..6-arm spirals.

## Rule generation

[ruleRandomizerContract.ts](ruleRandomizerContract.ts) shares requests, results,
and selection; 2D and Volume retain domain-specific variation/procedural
generators. The Randomize selector offers Curated, Variations, Procedural, and
Any (internal `mode`, Any as `mixed`); only rule shuffles use it, and they
keep the current neighbourhood. Global and section rolls apply an exact
eligible preset when Prefer curated rules is on, falling back to Procedural,
and otherwise take source weights from the Focus. Results record
exact-preset, variation-anchor, or procedural origin.

Selection proceeds neighbourhood -> Binary/Generations family -> preset after
eligibility filtering. This prevents a large catalogue from biasing
neighbourhood choice. Shuffles keep the current neighbourhood; focus rolls
resolve the neighbourhood first (from per-focus weights when it is free) and
keep only sources with an eligible anchor there, so a filtered focus
catalogue cannot bias it either.
Curated applies exact rules. Variations return Custom; Procedural does too
unless its rerolls keep landing on a preset, which it then applies. Named
weights/chances are per instrument in
[randomizerConfig.ts](../../constants/randomizerConfig.ts); state-count bands
and actual mutation/generation remain here.

Preset traits in [rulePresets.ts](../../constants/rulePresets.ts) describe
behaviour for selection; only Moore 8 and Von Neumann 4 presets carry them.
Global randomizer focuses may limit Curated/Variation anchors to presets with
given traits, so an untagged preset stays out of those pools. Tag a preset only
for behaviour it reliably shows, e.g. `blooming` for steady outward growth from
a small seed or `maze` for corridors that grow and settle. The `circuit`,
`traces`, `waves`, `worms`, and `microbes` procedural profiles write fixed Moore 8 counts modelled on
Moore 8 preset families, since their focuses support nothing else; 2D Random and
the Forms also draw them in other neighbourhoods, where counts above the
neighbourhood size drop out, and Volume's research profiles exclude them. The
`geometric` profile also writes fixed Moore 8 counts, from three families a
rule-space search found growing symmetric pictures from a tiny centred seed
(octagons, diamonds, and H-tree carpets); `symmetric-growth` tags the presets
that do so, a separate tag from the older, broader `geometric`. The
`unshaped` profile turns each birth and survival count on independently (one
density per rule between 0.2 and 0.5, never birth 0); Random and the Forms draw
it in both instruments, but no preset is tagged with it. The `domain` profile
writes live/dead-symmetric rules near the majority vote (survival mirrors
birth), surveyed on the four 2D neighbourhoods; in 3D they die out or strobe, so
Volume Variations give it no weight, while Volume Random and the Forms keep it
for range. Presets that this app's own survey derived from a catalogued rule
(the BelZhab Sediment variants, and Volume's app-survey crystals) use the
`experiment` tier and the source rule's reference; 2D ones take notation names,
while Volume's preset select shows names only, so its crystals take descriptive
ones. Volume Crystal's `crystal-growth` profile, tuned for Von Neumann 6, births
from one neighbour plus up to two higher counts (never 2 and 3 together, which
grow a solid block) and keeps every count alive, so a crystal grows from a small
seed and freezes; it models no preset family, so research tags never use it.
Volume Bursts' `bursts` profile writes Generations rules whose cells fire
together from noise: in Moore 26 a run of one to three births starting at 2 to
4 with survival S23, S34, S345, S456, or S4567; in Von Neumann 6 B1, B12, or
B123 with S1 or S23. Like `crystal-growth` it is a Pattern generator that
research tags never use. Its six app-survey presets (Ember, Breathing,
Ignition, and Lump Bursts in Moore 26; Fuzzy and Octahedral Bursts in Von
Neumann 6, all 40 states) start from Moore 26 B34/S34/C40, found while playing
with the instrument. Volume Fractals' `fractal` profile writes the linear
parity rules: odd births with even survival (Fredkin's rule, the parity of a
cell and its neighbours) or odd survival (Replicator, the parity of its
neighbours). In each neighbourhood these are exactly the four app-survey
presets Fredkin Fractal and Replicator Fractal, so procedural Fractals rolls
apply a preset. Volume catalogue traits are look tags for Volume Patterns
(`crystal`, `bursts`, `fractal`), separate from the research profiles.

Orchestration, lock policy, and regional randomization belong to
[state/randomizer](../../state/randomizer/README.md). Runtime code must not
read research documents or caches. Consult the
[dated research set](../../../docs/ca-rule-pattern-research/README.md) when
researching new presets or source provenance.
