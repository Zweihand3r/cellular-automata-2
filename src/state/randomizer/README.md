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
Random and Corona's any-preset seeds draw from the whole catalogue, Contours
and the warped presets included; other focuses list their presets (Organic,
Islands, and Waves list warped and contour seeds; see their entries). Warped
presets vary their Warp Amount and Size on mutation.

Seed adapters own focus subsets (Structured, Kaleidoscope, Organic, Maze, Bloom,
Circuit, Traces, Islands, Waves, Geometric, Worms, Microbes, Specimens, and
Volume's Structured, Kaleidoscope, Organic, Crystal, Bursts, and Fractals) and
lock targets. Resolve variant/pattern/source
fallback pools before weighting. A nonempty all-zero pool is a configuration
error, including for locked patterns; never relax a target or expand focus
eligibility to
recover. Fixed/image retention, region clamping, parameter
mutation/stabilization, and application remain in their owners. Per-call
`mutationChance` overrides remain supported; Islands passes 0.

Age stamps: `seed.ageStampWeights` gives every mode, None included, equal
weight in both instruments' default tables; focus tables keep their own
(Kaleidoscope None or Radial evenly, since other modes break its symmetry;
Geometric, Crystal, and Fractals always None, as a stamp on a few cells is
gone at once). Organic (both instruments) and Islands keep to soft stamps
(`seed.organic.ageStamp`, `seed.islands.ageStamp`): Smooth noise leads,
per-cell Noise is rarer since it shimmers on cells that hold still, and
Horizontal, Vertical, and Diagonal sweep one screen-wide gradient that never
repeats (`unrepeatedModes`), since stripes read as man-made. Organic also
takes Radial, as growth rings or ripples on its centred specimens and shaped
seeds, evenly with Noise; Islands leaves it out, since rings from the screen
centre cut across unrelated islands. Neither takes Angular or Follow mode.
The seed roll picks the mode; the ramp waits until the visual
has settled the Age loop (`createSeedAgeStampRampPatch` after the visual in a
full roll, after the seed in a Seed section roll, and the Volume twins).
`seed.ageStampRamp` then rolls Reverse, Repeats, and Range from its looped or
unlooped table: looped Age favours repeats (moving ripples) at full Range;
unlooped Age keeps repeats rare and sometimes takes a partial Range so the
gradient lasts. Noise takes only Range; None keeps the plain ramp. A visual
section roll leaves the seed's ramp alone. The age stamp lock keeps both
mode and ramp.

Variant is tied to Mode in both instruments ([lockPolicy.ts](lockPolicy.ts) and
its Volume twin): locking Variant also locks Mode at once, and unlocking Mode
also unlocks Variant. With Image or Fixed seeds, or a pattern without variants,
a Variant lock therefore keeps the current seed source or pattern from the
next roll; the Randomizer screen's Variant note says so.

## Global focus

A global roll reads only the Focus, Prefer curated rules, and the locks; Force
Randomize is the same roll with every lock treated as off, leaving the locks
set. A section roll (Rule, Seed, or Visual) is the same roll limited to that
section: it runs even when that section is locked but keeps its field locks.
Section headers in the panels and the toolbar's section buttons roll Random
whatever the Focus, so a good instrument can meet seeds, rules, or visuals no
matched roll would give it; they leave the last used focus as it is. The
Randomizer screen's section buttons, and their shortcuts in the home Randomizer
section's Rule, Seed, and Visual row, follow the Focus instead (see Any below),
and their labels name the focus they will use ("Randomize seed · Organic", or
Any when Any will pick one). Rule Randomize, Recipe, Tonal
style, and layer Styles steer only their own shuffle buttons; to keep something
through a global or section roll, lock it. 2D focuses are Random plus two groups
(`INSTRUMENT_RANDOMIZER_FOCUS_GROUPS`). Random draws the rule, seed, and visuals
independently from everything, so most rolls fail but some reach boards no
matched roll would. Forms (Structured, Kaleidoscope, Organic, Regions) promise
an arrangement: Structured, Kaleidoscope, and Organic leave the rule open and
shape seeds, regions, and visuals. Structured orders them, Kaleidoscope keeps
them symmetric, and Organic softens them. A Form can therefore grow a maze or
waves; only Patterns promise a behaviour. Regions arranges two rules instead
(see its entry below). Patterns (Maze, Bloom, Circuit, Traces, Islands,
Waves, Geometric, Worms, Microbes, Specimens) shape every unlocked section
toward one kind of behaviour. No focus bypasses locks or retained fixed/image
seeds, only Regions runs regions you have not switched on, temporarily, and
only Specimens needs them off.
2D offers Any (the default, a matched roll), Random, and both groups; Volume
offers Any (the default), Random, Structured, Kaleidoscope, Organic, and the Crystal, Bursts,
and Fractals Patterns (`VOLUME_RANDOMIZER_FOCUS_GROUPS`) with its own pools
and mixes. Focus-keyed config records need an entry for every focus of their
instrument; Any has none of its own.

Any picks one focus for each Randomize and Force Randomize by fixed shares: each
focus gets its pool's weight in `anyFocusGroupWeights` split evenly over the
whole pool (Random alone 1, Forms 3, Patterns 4, so Random comes up one
Randomize in eight, each of the four Forms about one in eleven, and each
Pattern one in twenty; in Volume, Random, each
Form, and each Pattern (Crystal, Bursts, Fractals) come up one Randomize in
seven where all are supported). Both instruments share the picking
([anyFocus.ts](anyFocus.ts)). While 2D regions are switched on (not a
Regions roll's temporary ones), each share is multiplied by
`anyFocusScalesWithRegions`: Patterns whose two rules look alike (Maze,
Bloom, Circuit, Traces, Islands, Worms) show little of the layout and drop
to a quarter, Waves and Microbes to 0.6, Geometric rises to 1.4, and
Regions doubles; Specimens never runs with regions on, so it drops out. That
gives Random about 16%, Regions 23%, each other Form 12%, Geometric 9%, Waves
and Microbes 4%, and the six 1.6% each. Focuses that do not support the
neighbourhood the roll keeps then drop out and the rest keep their relative
odds (as does Specimens on a board it cannot stage a pick on; see its entry), so a locked Von Neumann 4 picks Random,
Structured, Kaleidoscope, Organic, or Islands rather than handing Islands the
whole Patterns share; a custom mask picks Random, Structured, Organic, or (when the mask is
mirror-symmetric) Kaleidoscope. Every full Randomize and every Randomizer screen
section roll (or its home-panel shortcut) records the focus it used
(`lastUsedFocus`, session only): Any's pick, the chosen focus, or its Random
fallback. Under Any, the Randomizer
screen's Rule, Seed, and Visual buttons reuse it while it still supports the
neighbourhood they keep, so a Seed roll there after a Circuit roll gets Circuit
seeds; otherwise they pick first. Panel and toolbar section rolls use Random
and record nothing. Volume records, reuses, and falls back
the same way
([volumeFocusSupport.ts](../volumeRandomizer/volumeFocusSupport.ts)): Random,
the Forms, Bursts, and Fractals support both neighbourhoods and Crystal Von
Neumann 6 only, so a locked Moore 26 makes Crystal use Random and leaves it
out of Any. Volume focuses may also need a particular world, checked on every
roll since no roll changes it: Fractals needs a cube world without wrap of 32,
33, 64, 65, or 128 cells (`VOLUME_FRACTALS_LOOP_SIZES`); elsewhere Fractals
rolls use Random, Any leaves it out, and the Focus note says why. Prefer
curated rules applies to whichever focus is used, Random included.

Each 2D focus supports the neighbourhoods its `rule.neighborhoodWeights` give
weight ([focusSupport.ts](focusSupport.ts)); Random and the Forms support every
one, custom masks included, except that Kaleidoscope needs a custom mask to be
mirror-symmetric (left-right and top-bottom), and Regions, whose Corona pairs
Moore 8 presets, supports Moore 8 only, like a Pattern. Maze, Bloom, Circuit,
Traces, Waves, Geometric, Worms, Microbes, and (from its picks' rules)
Specimens support Moore 8 only, and Islands the four standard neighbourhoods. A free
neighbourhood is drawn from those weights, so it is always supported. A roll
that keeps an unsupported one uses Random for every section it rolls (rule,
Region B, layout, seed, visuals) and leaves the Focus selection as it is. Global
rolls keep the neighbourhood when Rule or Neighborhood is locked, Rule section
rolls when Neighborhood is locked, and Seed and Visual section rolls always.

Focus rule rolls respect the action's locks, pick or keep the neighbourhood,
then find that focus's eligible anchors there. Prefer curated rules (on by
default, persisted per instrument) applies an exact eligible preset whenever
one exists and the focus's procedural profile otherwise, so Variations are
skipped. With it off, the roll picks Curated, Variation, or Procedural from
that focus's `rule.sourceWeights`, and a source without an eligible anchor
drops out. Either way catalogue coverage cannot skew neighbourhood choice, and
a locked neighbourhood always gets a rule, though small curated pools may
repeat. Every focus needs a nonzero Procedural weight. Random's weights are
also the mix for the Rule section's Any and Procedural shuffles, so those
shuffles are fully random too. Procedural rolls also take their state
family and state-count band from the focus (`rule.stateFamilyWeights`,
`rule.stateCountBandWeights`); curated picks keep their preset's states. A
2D procedural roll that repeats a named preset is rerolled from the same
profile a few times; if it still repeats one, it applies that preset.
Toggling a count to make it Custom (birth 1 first) usually breaks the look,
and some profiles only write presets in a neighbourhood (domain in Moore 8).

- **Random (2D):** rule, seed, and visuals drawn independently at even weights:
  Curated, Variation, and Procedural a third each with Prefer curated rules off;
  every neighbourhood, state family, and state-count band; every procedural
  profile, the Pattern ones included (circuit, traces, and waves counts are
  Moore 8's, so elsewhere they lose their look); every seed preset with the
  shared age-stamp and mutation odds; every region layout; and every composition
  and recipe. Most rolls die out, flood, or churn; Random is for boards no
  matched roll would reach. Prefer curated rules still applies; turning it off
  gives the fullest randomness.
- **Structured (2D, Form):** any rule (the whole catalogue, every procedural
  profile at even weights, and a source mix that favours presets), except
  that 40% of rule rolls take Geometric's rule roll instead
  (`rule.focusRuleBlends`: its presets and `geometric` profile, Moore 8,
  when the neighbourhood is free or a kept Moore 8). That blend leaves out
  the presets that need Geometric's tiny seeds (9:43 at Knight,
  B23/S0145678/C8, Fredkin, Gnarl, Replicator). Seeds are ordered: half
  the rolls take a preset (bars, rectangles, single lines, starbursts,
  broad spokes, and lattices), the other half a varied seed
  (`seed.structured`) with rolled thickness, gap, and spacing: a
  rectangle, diamond, or ellipse outline 1–6 cells thick, nested
  rectangles (or, rarely, diamonds) 1–4 thick with gaps of 8–24, bars
  1–6 thick and 6–40 apart, a mesh 1–3 thick and 24–48 apart, or a
  checkerboard of 4–12 cell squares, all in the usual random box. A
  straight line gives the cells beside it 3 Moore 8 neighbours, so a Moore 8
  rule without birth at 3 grows only from line ends: when an active rule
  lacks it, the roll keeps to shapes and spokes. No organic region layouts. Visuals are
  crisp and age-led, mostly unlooped, with trails starting after the
  refractory band. Results still vary widely by design.
- **Kaleidoscope (2D, Form):** any rule, with the same 40% Geometric blend
  as Structured (the same presets left out), on
  shapes that stay mirror-symmetric about the grid centre at every grid size,
  even with parameter mutation: rectangle, diamond, and ellipse frames,
  nested rectangles and diamonds, filled diamonds and ellipses, and bullseye,
  on the full grid or, on half the rolls (`seed.kaleidoscope.boxSeedChance`),
  in a centred box at 35–65% of the grid on both axes, which leaves the
  rules room to grow. Each box side keeps the grid's odd/even parity so
  the margins match and the seed mirrors about the grid centre. The rules
  keep that symmetry, so every board stays symmetric. Bars, lattices,
  crosses, and spokes are symmetric only on even or only on odd grids,
  spirals never, and an off-centre or wrong-parity box misses the centre;
  a filled rectangle overcrowds and dies under most rules. On the full grid
  the rectangle frame lies along the grid edge, so when an active rule
  starves on lines (as in Structured) a full-grid roll leaves it out. Age stamps
  are none or radial. Region layouts are centred and mirror-symmetric
  (`region.centeredLayoutChance` is 1 for it; see [Rules and
  regions](#rules-and-regions)).
  Visuals use broad mixes that lean toward layered pictures.
- **Organic (2D, Form):** any rule (the whole catalogue, as Structured),
  except that 40% of rule rolls take Islands' rule roll instead
  (`rule.focusRuleBlends`): domain rules (Anneal, Day & Night, Holstein,
  and the `domain` profile) in Islands' neighbourhoods, when the
  neighbourhood is free or a kept one Islands supports. SediMental comes
  only from Islands' own preset share, so the blend never picks it. Before
  that blend, 25% of rule rolls pick one of Microbes' soft-bodied presets
  outright (`rule.focusPresetShares`): Amoeba, Dance, Bacteria, or
  Diamoeba, so rolls are about a quarter microbes, 30% domain rules, and
  45% open. Seeds are clustered noise (Soft Clusters, Large Islands, Cloud
  Gaps, with the usual parameter mutation), or on 40% of rolls
  (`seed.organic.shapedSeedChance`) a warped shape or contours (Blob, Tree
  Rings, Membrane, Wavy Spiral, Contour Bands, Terraces); when every active
  rule treats live and dead cells alike (a domain rule), the roll leaves out
  Cloud Gaps, whose land the dead grid edge eats within about 1,000 steps,
  and keeps only the broad shaped seeds (Blob, Wavy Spiral, Terraces):
  domain rules smoothed Tree Rings' and Membrane's thin lines away within
  1,000 steps (0–1% land left), and Contour Bands' default left too little
  land. The microbe presets take seeds Microbes never uses (`seed.organic`), so
  they grow pictures of their own: one specimen, noise in a centred box
  24–40% of the shorter side (a petri-dish Bacteria colony with growth
  rings, a round spreading Dance colony, a lone wandering Amoeba, a solid
  Diamoeba), or, for Amoeba on 60% of its rolls, Organic's clustered
  presets, where it grows a slime-mould network, and for Diamoeba on half,
  Cloud Gaps, where it grows large rounded plates. These seeds skip
  mutation, and an inverted seed flips their density (inverted, Bacteria
  and Diamoeba flood). Organic's looks stay as they are: trails fill the
  microbes' churning insides, so bodies read as solid, softly glowing
  blobs with a halo edge, where Microbes shows grainy bodies by Age. Region
  layouts favour clustered noise, marble, and cracks, with soft waves, ellipses, and
  rings; no straight or angular cuts. Visuals colour both sides with mostly
  looping, smooth gradients (Plasma, Loop/Fade, Cycle). Domain rules keep
  the seed's blobs as land and sea; other rules soon reshape it, so there
  the organic character lives mainly in the regions and visuals. The
  `organic` trait is not favoured: its presets mostly flood or stay dense
  from Organic's own seeds; the shared microbe presets keep their bodies
  because they take seeds of their own.
- **Regions (2D, Form):** pairs two rules across a region layout. Each
  pairing (`regionPairing` config, [regionPairings.ts](regionPairings.ts))
  names an inside and outside rule role, its own never-inverted layout,
  seeds, recipe and composition weights, and a look that ties Region B to
  Region A. The pairings are Corona (below), Rivers, Coast, Mirror, and
  Mandala (Tree Rings, Wedges, Veins, and Shoreline were tried and left
  out). Global Regions rolls pick a pairing by `regionPairing.weights` (a
  fifth each), or keep a locked layout's; other focuses read the board's.
  A pairing may set its own visual preset odds (`presetChance`,
  `presetBoosts`); otherwise the Regions focus's apply. Each pairing draws
  its own layout, so Seed, Visual, and Rule rolls read the board's pairing
  from it; Mirror, which shares line and wave layouts, is read from its
  rules instead (Region B runs Region A's opposite). The Regions panel and
  the Randomizer screen's Regions section have a Randomize pairing selector
  (Any or one pairing,
  persisted as `strategies.regionPairing`) with a shuffle that rolls the
  whole board as a Regions roll in that pairing, respecting locks. As a
  local Regions action it switches regions on for good (temporary ones
  included). Its label shows the pairing the last Regions roll used, as a
  "Last used: Coast" summary (`lastUsedRegionPairing`, session only).
  Rivers grows a river through a cracks layout (scale 0.3–0.4, thickness
  0.11–0.15; `regionPairing.rivers`) from one spring: a 7–9 cell box of 50%
  noise centred on a crack cell, at least half the crack's thickness in,
  nearest a point rolled in the middle 40% of the grid. The spring needs the
  crack layout on the CPU ([ruleSplitCracks.ts](../../simulation/rules/ruleSplitCracks.ts)),
  searched outward from that point;
  with the seed box locked it falls back to Bloom's small seed. Region A
  rolls a river (`rivers-inside`: Land Rush, ThrillGrill, Magnezones, and
  Circuit Genesis, which fills fastest and rolls at half weight), which
  fills its network in birth order and then holds, so Age bands outward from
  the spring and Scan and Contour streaks run downstream; or, on 75% of
  rolls that pick Ember or Afterimage, lava (`rivers-lava`: Cheerios,
  SnowLife, Land Rush 2), which keeps churning. The Lava rule is not used:
  it never spread from a spring (0–2% of the network by step 3,000 in the
  Lava survey, 300×200), only from noise covering the cracks, which
  Rivers cannot seed apart from the land. Lava rolls only with those
  looks, a Visual roll over lava picks only them, and Rule rolls never roll
  lava. On 15% of Rivers rolls that can grow lava (Region A's rule free, or
  a kept lava rule) one of the Lava specimen's three presets applies
  (`regionPairing.rivers.lavaPresetChance`, `lavaPresetIds`: Lava, Magma,
  Cooling Flow, evenly), and a free Region A then always grows lava, so
  about 30% of Rivers rolls are lava (18% before), half in those presets.
  Region B (`rivers-outside`) sets the story, and its look follows
  its rule: bare ground (Majority Vote, which never births beside the river,
  about four rolls in ten) shows nothing; riverbank life (Conway, HighLife,
  DryLife), busiest on the banks, takes Corona's surface look; overgrowth
  (Coral, Slow Blob, Shoots and Roots) fills the land, drawn in Base as a dim
  tint of the river's strongest colour.
  Coast sets solid land (`coast-land`: Bugs or Slow Blob, which hold the
  land 92–95% solid and nearly still) against the sea (`coast-sea`) on
  clustered-noise islands or a wave coastline with Unevenness 0.6–1, half
  each (`regionPairing.coast`; other wave rolls take Unevenness 0.4–1, since
  a plain sine reads as artificial), from 75% noise across the grid. Wave
  coastlines are sharp (half), long (same amplitude, about twice the
  wavelength) or gentle (same wavelength, little amplitude). The sea is a
  stylized ocean (Rainzha, Spirals, Flaming Starbows, BelZhab, Fireworks,
  Xtasy) that churns everywhere; surf rules (Star Wars, Bombers), fed by
  the shore, left long trace lines that did not read as sea, so they are
  not used. Region B matches Region A's layers, so the land holds
  its Age colour and the waves show in the same layers; the look is
  Islands' recipes without Contour, with the coastal-map presets on about a
  third of rolls.
  Mirror runs a binary rule in Region A (`mirror-inside`: the Life family,
  Pseudo Life, Star Trek, and the Flocks, Conway and HighLife boosted) and
  its opposite in Region B, derived rather than rolled (`outsideRole:
  'opposite'`, [ruleOpposite.ts](../../simulation/rules/ruleOpposite.ts));
  Life's opposite is AntiLife. The two read as negatives of each other, and
  their seam never settles: each side sees the other's background as a wall
  of live cells. The layout is a line (40%) or a wave with Unevenness 0.6–1
  (`regionPairing.mirror`), seeded with 35% noise across the grid, which
  Region B's opposite rule turns into its negative by itself. Region B
  matches Region A's layers. Most rolls (70%) show Base only, where the two
  sides are exact negatives in the Alive colour; the rest show Age, where
  Region B's background ages into one colour while its seam keeps being
  reborn and glows. With Alive off every roll takes Age. Recipes are
  Corona's without Loop/Fade, whose Age lead would force Age, and no
  presets. Region B's grid edges also read as a seam
  (outside the grid is dead), a rim the user chose to keep. Mirror needs to
  set Region B's rule and a binary Region A, so with Region B's rule locked,
  or a locked Generations Region A, rolls pick another pairing even when
  Mirror is selected. Rule rolls on a Mirror board keep Region B on Region
  A's opposite.
  Mandala grows a Geometric picture from Geometric's tiny centred seed
  (never its large seeds, which would start every ring at once) across
  centred, half-and-half rings or bands (`regionPairing.mandala`: circle,
  square, or diamond rings, or horizontal or vertical bands, a period of
  12–24% of the shorter side), so its texture changes at every ring while
  it stays exactly symmetric: every rule here counts neighbours the same in
  all directions. Bands and Rings layouts both read as Mandala. Region B
  rolls only a listed partner of Region A's preset, and the layout only a
  shape the pair crossed (`rulePairs`, the 112 ordered pairs in
  [mandalaRulePairs.ts](../../constants/mandalaRulePairs.ts) from the
  Mandala survey). A crisp symmetric-growth centre (Circuit Genesis,
  Bloomerang, B23/S0145678/C8, H-trees, ThrillGrill, weighted 3:1) takes any
  partner that carries the front across its ring: Waves, Bloom, Maze, and
  Circuit rules (weighted 2:1) or another symmetric-growth rule; BelZhab,
  Fireworks, and Magnezones grow at the centre around symmetric-growth
  rings. Centres roll binary against Generations 1:3, so H-trees (binary)
  leads no more than the others. The parity rules (Fredkin, Replicator,
  Gnarl) are left out: they re-birth a sixth to a quarter of their cells
  every step, mostly flickering, which reads as noise in a live mandala.
  Most Bloom and Maze carriers skip diamonds, whose staircase edge their B3
  births cannot cross. About 70% of rolls get a carrier partner. Rule rolls
  on a Mandala board keep its layout and roll a
  pair that crosses its rings or bands. Region B usually matches Region
  A's layers,
  so texture alone draws the rings; Age leads with Trails and Refractory
  beside it, with Geometric's recipes and presets. On 30% of rolls
  (`regionBContrast`) Region B complements Region A's layers instead,
  mostly by swapping the accent beside Age (Age with Age + Trails or
  Trails, Age + Trails with Age or Age + Refractory), and only with layers
  its rule can show: Refractory needs refractory states, and Trails needs
  a rule that kills cells (not H-trees or the without-Death rules, which
  also never take Trails alone as a centre). Like Mirror, Mandala
  needs to set Region B's rule, so a locked Region B rule, or a locked
  Region A rule that is not a listed centre, picks another pairing.
  Corona is a sun grown inside a centred circle 25–50% of
  the shorter grid side across (`region.equalAreaChance` and
  `equalAreaSideRange`), small enough to read as a sun against a sea of
  stars, and never inverted, so Region A is the inside. `rule` config
  records are keyed by role (a focus, or one of Corona's): a role's
  `curatedPresetIds` add presets beyond its traits, a `curatedPresetBoosts`
  entry of 0 leaves one out, and `curatedStateFamilyWeights` replaces the
  even binary/Generations split curated picks make before picking a preset.
  Region A rolls like Bloom and Maze together (presets tagged `blooming` or
  `maze`, the `bloom` and `maze` profiles), except that 30% of rolls take
  the `corona-boiling` role (`rule.focusRuleBlends`): a curated list of
  chaotic rules (Lava, Feux, Dance, Gems, Gems Minor, Walled Cities,
  Eppstein, Virus, Cheerios, Electrified Maze, Magnezones, SnowLife) that
  boil inside the circle. Many need four or more neighbours to birth, so
  they boil only what they are given: a boiling sun is always seeded with
  Balanced or Dense Random noise over the sun's box, unmutated
  (`seed.regions.boilingSeedPresetIds`; Balanced only under a Region B rule
  that keeps solid blocks). In the boiling survey (300×200, a circle 76
  cells across, Conway outside, 400 steps) every boiling rule kept 95% of the
  circle alive within 1–18 steps from 30–70% noise covering it, where a
  solid circle stalled or died under 5 of 12 and Bloom's small seed never
  filled 6 of 12 (Dance and Walled Cities among both). Region B rolls from
  the `corona-outside` role:
  presets tagged `life-like` except 34 Life, which stays busy far from the
  rim; the Life variants DrighLife, B3678/S23, LowDeath, IronLife,
  HoneyLife, and Morley; and the Generations rules Frogs, Snake, Swirl,
  Banners, Burst, Burst 2, B3456/S235678/C9, Blinkers, and Orthogo, which
  the Life family outweighs three to one; plus the `balanced` profile,
  binary only. Living on the Edge forms moving blobs that compete with the
  sun, so it is not used. Moore 8 only. Seeds (`seed.regions`) must reach
  into the sun: any preset except the single diagonal line (B3 rules starve
  on its 2 neighbours) and a single rectangle, diamond, or ellipse frame
  whose box encloses the sun's; Bloom's small centred seed, which fills the
  sun from within; or a filled circle (Filled Ellipse, unmutated; the filled
  rectangle or diamond under a locked area layout) in a box
  the size of the sun, each side keeping the grid's odd/even parity, which
  starts the sun whole. Its cells would otherwise share one age, so it
  carries a random or radial age stamp (evenly)
  (`seed.regions.circleAgeStampWeights`), which speckles or rings the sun
  and shows best under a looped Age; the look's loop is left to the roll.
  Outline and concentric circles left gaps inside the
  sun, and rings sometimes woke no life outside under maze rules. A Region
  B rule that survives at 5–8 neighbours (`seed.regions.solidBlockSurvival`:
  B3456/S235678/C9 and the Bursts) keeps any solid block, so it grew dense
  seed outside the sun into a second sun; under such a rule seeds stay
  inside the sun (centred or circle). About 1% of any-preset seeds still
  miss the sun (sparse meshes, off-centre single lines). Visuals are
  age-led, and the life outside
  shows only Age or Base, tied to the sun's colour so it reads as the sun's
  surface ([visualRandomizer.ts](visualRandomizer.ts)). The sun's Age
  gradient never ends at the background: recipes that hold (Rise/Fall,
  Terrace, Burn-in, Heatmap) or flow (Loop/Fade, Tide, Plasma) roll, and
  Pulse, Streak, Fade, and Ring recipes do not. An Age gradient that ends on
  its start colour (a closed Flow loop) gives the Flow look: Region B shows
  Age, so its young life shows the loop's start colour. Any other gives the
  Glow look: Region B shows Base in the Alive colour, which is set to the
  Age gradient's final colour, the colour the sun holds, and Age stops
  looping. Glow needs Alive on; with it off Region B shows Age. Corona
  rolls no visual presets, since they would break that look. A
  boiling sun's cells stay young, so it shows the start of its Age gradient
  and pairs only with Loop/Fade, Tide, and Plasma, whose Age starts on a
  colour (`visual.coronaBoilingRecipes`; Rise, Burn-in, and Heatmap start on
  a deep shade of the background and leave it dim). Only full rolls that
  also seed the sun boil it: the Seed, seed pattern, and seed box locks off,
  and a layout with a box (an area layout, or any while the layout is
  unlocked). They need one of those recipes, or with Visual locked an Age
  start with `visual.coronaBoilingStartContrast` (2:1) against the
  background. Rule rolls keep the seed, so they never boil the sun, and
  Visual rolls over a boiling sun pick only those recipes
  ([coronaLook.ts](coronaLook.ts)). A
  full Regions roll with regions off runs them temporarily
  (`ruleSplitTemporarilyEnabled`, see
  [split rules](../../simulation/rules/README.md#split-rules)) without
  turning the switch on; the next full roll by another focus turns them off.
  Regions you switched on stay on, and section rolls never change the on/off
  state. In the Corona survey, interiors that hold (mazes, the
  Life without Death family) kept the life just outside the rim 3–7 times as
  active as the far field; B1/S1/C5 and B2/S34568/C10 barely interacted, and
  neither is tagged `blooming`. A second survey (300×200, a circle 76 cells
  across, 500 steps) grew all 149 Moore 8 presets outside Life without
  Death or Maze from noise in the circle and across the grid: life-like
  rules changed 10–26% of rim cells each step and stayed nearly still far
  away (3–13% from full noise), where 34 Life stayed at 20–45% everywhere;
  the added outside rules match that profile. Every preset grown inside
  with Conway or HighLife outside left the outside's rim and far field as
  they were; the boiling list changes half or more of the circle's cells
  each step while holding 30–70% of it. A pairing survey (see the
  [research note](../../../docs/ca-rule-pattern-research/behaviour-survey-2026-11.md))
  tried Tree Rings, Wedges, Veins, and Shoreline, which were left out.
- **Maze (2D):** Curated and Variation anchors come from presets tagged
  `maze` (Maze, Mazectric, Maze with Mice, Mazectric with Mice, B2/S2345,
  and Land Rush, all Moore 8);
  Procedural uses only the `maze` profile. Moore 8 only. Seeds are presets
  that grow irregular corridors (noise, spokes, rings, ellipses, diamond
  frames, coarse tiles); straight lines, rectangles, and fine lattices print
  stripes or grids instead. Maze skips diamond frames and B2/S2345 skips
  large tiles and block meshes, which they often stall on; rolls read the
  rule they just rolled. On `seed.maze.smallSeedChance` of rolls (40%) the
  maze instead grows from Bloom's small box and growth seeds, since maze rules
  grow from small seeds like blooms; half of those boxes sit on the centre and
  half anywhere within 80% of the free space around it. No organic region
  layouts. Visuals: see Growth visuals below.
- **Random (Volume):** as 2D Random, from Volume's own lists: every source,
  neighbourhood, state family and state-count band, procedural profile (domain
  and unshaped included), seed preset, composition, and recipe at even
  weights.
- **Structured (Volume, Form):** any rule (every procedural profile at even
  weights, with a source mix that favours presets) on the geometric seed subset,
  with age-led compositions and crisp, mostly unlooped styles.
- **Kaleidoscope (Volume, Form):** any rule (as Volume Structured) on shapes
  centred on the full volume: box, octahedron, and ellipsoid shells, nested
  boxes and octahedra, concentric ellipsoids, and filled octahedra and
  ellipsoids. Shapes stay mirror-symmetric about the centre, and unchanged when
  axes swap, at every cube size even with parameter mutation, and the rules keep
  that symmetry (also in a sphere world or with wrap). Planes and lattices are
  symmetric only at some sizes; a filled box fills the volume and dies out under
  most rules. Age stamps are none or radial. Visuals use broad mixes that lean
  toward layered pictures.
- **Organic (Volume, Form):** any rule (as Volume Structured) on clustered noise
  (Soft Clusters, Large Islands, Cloud Gaps, with the usual region and parameter
  mutation). Visuals colour both sides with mostly looping, smooth gradients
  (Plasma, Loop/Fade, Cycle). Volume has no region layouts, so churning rules
  soon turn the volume into a textured block; the organic character shows best
  on rules that settle or stay sparse.
- **Crystal (Volume, Pattern):** Von Neumann 6 only; Moore 26 growth fronts are
  cubic, so its crystals are textured cubes that keep churning. Curated anchors
  come from presets tagged `crystal`: Crystal Growth 1 (B13) and five app-survey
  crystals, Octahedron (B1), Faceted (B12), Block (B14), Smooth (B125), and
  Etched (B135), all with every count surviving. Procedural uses the
  `crystal-growth` profile (birth from one neighbour plus up to two higher
  counts, every count surviving), binary only, so grown cells hold. Variations
  are off. The seed is a small filled box on the centre, one or three cells
  across on odd volume sizes and two or four on even ones, never inverted or
  mutated and without an age stamp, so the crystal stays symmetric. Visuals are
  age-led with mostly looping age, so growth rings repeat across the grown
  crystal. Crystals grow until they reach the volume's walls and then freeze.
- **Bursts (Volume, Pattern):** the volume fires in repeated bursts. Scattered
  embers ignite into balls that grow, merge into one mass, and fade, leaving
  embers that fire again once their refractory states run out, so one burst
  comes every state count plus about seven steps. Both neighbourhoods
  (Moore 26 weighted 2 to 1, for its wider family). Curated anchors come from
  presets tagged `bursts` (Ember, Breathing, Ignition, and Lump Bursts in
  Moore 26; Fuzzy and Octahedral Bursts in Von Neumann 6); Procedural uses the
  `bursts` profile. Generations only, long state counts (25 to 64): below
  about 16 states the volume churns instead. Variations are off. From noise
  the first burst erases the seed's character, so only symmetry lasts. Seeds
  (`seed.bursts.variantWeights`) are fine noise (sparse, balanced, dense) on
  the full volume or a box; clustered noise (Soft Clusters, Large Islands,
  Cloud Gaps) in Moore 26 only, since it freezes some Von Neumann 6 bursts
  into lumps; or a mirror-symmetric shape on the full volume (octahedra and
  ellipsoids in Moore 26, ellipsoids in Von Neumann 6; never inverted, age
  stamps as Kaleidoscope's), whose bursts stay symmetric for good. A
  symmetric board's embers die together, so shapes go only to rules that keep
  firing from them: Moore 26 with two or more births and survival at 3, Von
  Neumann 6 without a birth at 3. Rolls read the rule they just rolled; Seed
  rolls read the current one. Without an eligible family the others keep
  their relative odds. A tiny centred seed, planes, boxes, and box or
  octahedron shells die under most bursts rules. A burst leaves up to nine
  tenths of the volume refractory and trails mark nearly every cell it reached, so visuals are alive-led (mostly
  age, some plain) with the refractory layer now and then for an afterglow
  that fades between bursts; trails are off.
- **Fractals (Volume, Pattern):** a small centred seed grows nested,
  self-similar copies of itself, the fronts reflect off the walls and cancel,
  and the volume returns to the seed and grows again. Only the linear parity
  rules do this: Fredkin Fractal (odd births, even survival) and Replicator
  Fractal (odd births and survival) in each neighbourhood, binary only, since
  refractory states break linearity. Curated anchors are those presets
  (tagged `fractal`); the `fractal` profile writes the same rules. Variations
  are off. The loop needs a cube world without wrap of 32, 33, 64, 65, or 128
  cells (63 and 127 kill Replicator); elsewhere the fronts fill the volume
  once they reach the walls, so other worlds use Random. A loop takes about
  the cube size in steps (31 at 32³, 63 at 64³, 127 at 128³) and twice that
  from an asymmetric seed. Seeds (`seed.fractals.variantWeights`) sit on the
  centre, never inverted and without an age stamp: a point (one cell, or 2³
  on even sizes), a small box, shell, octahedron, or ellipsoid (3 to 10
  across, with parameter mutation), or a small balanced noise blob, which
  replicates into copies of itself; points and blobs are never mutated, since
  a thinned blob can come out empty. Nearly every alive cell changes each
  step, so alone the fractal strobes, and near each loop's end the volume
  flashes nearly full for a step or two. Visuals are trail-led with short
  trails (2 to 6 steps, not looping) that steady it without filling the
  volume; B0's flashing safety pause does not cover these rules.
- **Bloom (2D):** Curated and Variation anchors come from presets tagged
  `blooming` (the Life without Death family and Plow World, Coagulations,
  Coral, Bugs, Slow Blob, and H-trees, all Moore 8); Procedural uses the
  `bloom` profile. Moore 8 only. The seed is a small centred box, wide or
  tall (`seed.bloom`: short side 5–12% of the shorter grid side, at least 8
  cells, long side 1.5–2.5 times it), or a single cell when every active rule
  births from one neighbour and seed mode, region, and inversion are free, on
  `pointSeedChance` of rolls (H-trees then draws its fractal; from a box it
  fills a square of fine texture). Rules that birth from one neighbour
  otherwise take any compact preset; the rest take noise-like growth seeds
  (balanced and dense noise, soft clusters, pinwheels), and Coral and Bugs
  only dense noise and clusters.
  Rolls read the rule they just rolled; Seed rolls read the current one.
  Radial region layouts and cracks are weighted up when regions are on.
- **Growth visuals (Bloom and Maze):** both grow out and then mostly hold
  still, so age records when each cell was born. They share age-led
  composition weights and recipe weights that favour recipes built to
  loop age (Cycle, Loop/Fade, Plasma's Swim-loop; Pulse and Loop/Fade for
  lineage colours), so about three in four rolls keep rings moving over the
  finished pattern; the rest are long unlooped sweeps behind the growing
  edge. The chosen style keeps its own loop and lengths.
- **Circuit (2D):** lasting bars and pads of live cells on a refractory wave
  board, from the BelZhab Sediment family (B23/S145678, S0 optional, 6+
  states), which keeps this look only in Moore 8, so the focus supports
  Moore 8 only. Curated anchors are presets tagged
  `circuit` (BelZhab Sediment and its 6 to 8 state variants); Procedural is
  the `circuit` profile with 9 to 24 states, so it never reproduces a
  preset. Variations are off: changing one count almost always loses the
  look. Seeds are line grids (meshes, diagonal bands), ellipse outlines, and
  diamond outlines; filled shapes, tiles, rectangles, and single lines often
  flood the grid with one solid block. Visuals are age-led over refractory
  (bars on the board) with mostly unlooped age; trails are mostly off.
- **Traces (2D):** structure drawn by trails, left behind by moving shapes.
  Curated anchors are presets tagged `traces` (Glissergy, Star Wars,
  Transers, Transers II, Bombers, Brian's Brain, OrthoGo, Snake, Sticks, all
  Moore 8); Procedural is the `traces` profile modelled on them (B2 with an
  occasional birth from 5 to 8, S345 plus a few of 0, 6, 7, 8), Generations
  only, with a small Variation share. Moore 8 only.
  Seeds are fine noise; clustered noise often stalls generated rules.
  Visuals are trail-led, trails usually start at death, and styles favour
  long unlooped trails with a few looping ones.
- **Islands (2D):** land and sea. Large islands come from domain rules:
  live/dead symmetric rules (swapping live and dead cells gives the same
  rule) that coarsen balanced land into a few large islands, which round off
  and shrink as the dead grid edge slowly eats land. Small islands come from
  SediMental, which grows octagonal islands that merge and hold still.
  Curated anchors are presets tagged `domain` (Anneal, Day & Night,
  Holstein, all Moore 8); Procedural is the `domain` profile, which in Moore
  8 only finds those presets, binary only since Generations versions die
  out, and kept to 10% of rolls so curated boosts set the preset mix.
  Holstein merges noise into one or two blobs, so its weight is boosted
  down to a quarter (`rule.curatedPresetBoosts`). Variations are off: one
  changed count breaks the symmetry and one side takes the grid. A quarter
  of rule rolls pick SediMental outright (`rule.focusPresetShares`) when the
  neighbourhood is free or Moore 8. Seeds follow Region A's rule, so Region
  B takes SediMental exactly when Region A has it and otherwise a domain
  rule. Majority freezes at once; Stains, Walled
  Cities, Assimilation, Solid islands grow amongst static, Slow Blob, and
  other blob rules freeze, fill with pinhole lakes, or churn, so none is
  used. All four standard neighbourhoods are supported, each with its own
  coastline texture, but a free neighbourhood favours Moore 8 and Von
  Neumann 12: generated rules in Von Neumann 4 and Moore 24 mostly merge
  into blobs. Seeds fill the grid without mutation (`seed.islands`; a box
  ringed by sea or density jitter lets one side win). SediMental takes noise
  with 28–36% land and features 14–40 cells across: its islands collect
  sediment, and finer or denser noise merged into one mass within a few
  hundred steps (fine noise under 36% land died out). Domain rules take
  noise in two bands, half each (`seed.islands.sparseIslandChance`):
  archipelagos, at 42–48% density (a little under half land) and features
  16–48 cells across, which keep separate islands in one sea for a few
  thousand steps while the edge slowly eats them; and continents, at 58–70%
  density so the edge does not win early, at feature sizes rolled evenly on
  a log scale from 6 cells to a third of the shorter side. Finer noise
  merged into one blob within a few hundred steps, 50% density into one or
  two bodies, and under 42% the land was gone by step 2,000–3,000. On 15%
  of rolls they take a shape with 6–16 cell bands and equal gaps, by preset
  (`seed.islands.ruleShapeKinds`): centred rings or warped rings (12–16 cell
  bands, Warp 12/25, which settle into concentric organic rings) for Anneal,
  which freezes at once on any rectangular seed; rings, nested rectangles,
  or a checkerboard of 16–32 cell squares for Day & Night; rings or nested
  rectangles otherwise. On 20% of the remaining rolls
  (`seed.islands.contourChance`) they take contour land: Terraces (a few
  large continents with lakes) or wide Contour Bands (3 levels, 50% width,
  scale half the shorter side; crescent islands under Anneal), half each.
  An inverted seed flips the density, or a contour seed's width, so the
  land share holds. Warp and Contours survey (385×217, 2,000 steps, three
  trials per domain rule): Terraces kept separate islands in 8 of 9 runs,
  wide Contour Bands 7 of 9, and warped 16-cell rings 8 of 9 (Day & Night
  merged them into one island), against 5 of 9 for archipelago noise and 6
  of 9 for plain rings. Visuals colour both sides, land by age and sea by
  trails. Nearly all land stands from the seed, so unlooped age settles into one
  colour and only shores that moved show young bands: Terrace steps them
  into crisp coastal bands and Contour draws them as lines. Presets apply
  on 40% of Islands rolls, and four coastal maps (Coastal Map, Tropical,
  Arid, and Arctic Coast: new land maturing through four crisp land colours
  over stepped shallows; only Coastal Map shows in the preset menus) take
  about 80% of those, so about one Islands roll in three is a map.
  About half the rolls loop age, trails, or both, drawing coastline rings
  where shores moved.
- **Waves (2D):** excitable media: thin live fronts sweep the grid trailing
  refractory bands as rings and spirals. Curated anchors are presets tagged
  `waves` (Spirals, Xtasy, RainZha, Flaming Starbows, Fireworks, all Moore
  8); Procedural is the `waves` profile modelled on them (births at 2 plus a
  few of 3 to 6, survival S1, S14, or S1456). Births without 2, or survival
  without 1, seldom wave. Generations only, 5 to 24 states mostly (3 never
  waves and 4 only half the time); Variations are off. Moore 8 only. Seeds
  are noise, clustered noise, spiral, coil, pinwheel, and bullseye shapes,
  and the warped and contour seeds Tree Rings, Wavy Spiral, Tendrils, and
  Contour Lines: wave fronts start from broken edges, while straight edges
  and filled boxes send flat fronts that meet and cancel. In the Warp and
  Contours survey (256×144, 500 steps, five wave presets, three trials) the
  warped and contour seeds waved in 15 of 15 runs, against 12 for the plain
  spiral and 9 for the bullseye; the waves themselves look as before.
  Visuals are refractory-led, and trails mostly start after the refractory
  band.
- **Geometric (2D):** a symmetric picture grows from one seed on the exact
  grid centre: square carpets, diamonds, octagons, and stars of stripes.
  Curated anchors are presets tagged `symmetric-growth` (Circuit
  Genesis, 9:43 at Knight, ThrillGrill, H-trees, Fredkin, Replicator, and
  Gnarl grow crisp pictures; Bloomerang and B23/S0145678/C8 are crisp for
  100–200 steps, then churn as symmetric mandalas). Circuit Genesis grows
  a crisp picture from nearly any vertical or horizontal seed, so its
  preset weight is boosted (`rule.curatedPresetBoosts`) and it takes about
  a third of the curated rolls. Procedural is the
  `geometric` profile: octagons (B34…/S1234…), diamonds (B23…/S1234…,
  never survival at 5), and H-tree carpets (B1…/S123…). Generations only
  for procedural rolls, mostly 9+ states; Variations are off (one-count
  changes to the parity presets churn). Moore 8 only. Seeds have no
  mutation or age stamp, and each side shares its grid side's parity so
  the seed sits exactly on the centre and the rule keeps its mirror
  symmetry. Half of the rolls (`seed.geometric.seedKindWeights`) take a
  tiny seed: a filled or outlined rectangle, diamond, or ellipse 3, 5, or
  7 cells across. The rest take a large seed 1 cell thick: one rectangle
  or diamond outline 25–80% of the grid (30%, square on some rolls),
  nested rectangles across the full grid with gaps 5–14% of the shorter
  side (10%), or a mesh in a centred box 40–70% of the grid (10%). Line
  and mesh bands are 2 cells thick on even sides so they stay symmetric.
  A straight line gives the cells beside it 3 Moore 8 neighbours, so rules
  without birth at 3 (carpets, H-trees) grow only outward from a
  rectangle outline's corners and leave it empty inside; they take
  diamond outlines. Nested diamonds and ellipses churned into fine noise,
  ellipse outlines read as rings, and full-grid meshes tile most rules
  like wallpaper, so none of them is in the shared mix. Presets can have
  their own mix (`seed.geometric.ruleSeeds`): 9:43 at Knight (dies),
  B23/S0145678/C8 (churns), Gnarl (sparse dots), and Fredkin and
  Replicator (their copies break up) keep tiny seeds. Circuit Genesis
  mostly takes vertical and horizontal structure: lines (30%: bars
  across the grid or in a centred box, one line through the centre, or a
  centre cross), meshes across the grid 15–30% of the shorter side apart
  (15%) or in a centred box (10%), rectangle outlines but never diamonds
  (15%), nested rectangles (15%), and tiny shapes (15%). On a grid with an
  even side the tiny shape is
  5 or 7 cells across before matching (even sides 6 or 8): 4-cell shapes
  stalled octagons, Bloomerang, and ThrillGrill. When every active rule
  births from one neighbour, 35% of rolls seed a single cell (2 cells on
  even sides), except Gnarl, which only flickers around one. Visuals are
  age-led growth rings (looping age, Scan, Contour, Terrace), with
  Refractory on Generations rules. Fredkin, Replicator, and Gnarl replace
  nearly every cell each step, so their rolls take trail-led compositions
  with 2–6 step, non-looping trails (`visual.geometricStrobing`), as Volume
  Fractals does. Region layouts are centred shapes, rings, and axis-aligned
  bands.
- **Worms (2D):** long segmented worms, or crowds of short crawlers, are
  the picture: each body is a live head and a refractory tail. Traces draws
  its picture with trails; Worms shows the bodies. Curated anchors are a
  list (`rule.curatedPresetIds`), not a trait: Star Wars, Sticks,
  Incredible Machines (shorter dotted worms), and Caterpillars (long
  striped worms), boosted so long worms lead, and Worms and Rake (crawling
  crowds). Star Wars and Sticks stay in Traces too. Procedural is the
  `worms` profile: two rolls in three are long worms (B2/S3456, sometimes
  with birth at 7 or 8), the rest crawlers (B2 plus 5 or 6, sometimes with
  7 or 8, survival exactly 3467 with 8 half the time). Generations only, 6 to 8 states for procedural rolls
  (`rule.minimumStateCount`); Variations are off (about half of one-count
  changes stop the crawl). Moore 8 only. Seeds are noise without mutation,
  by Region A's rule (`seed.worms`): fine noise on the full grid at 8–14%
  for Star Wars and procedural long worms, 8–16% for Sticks, 22–34% for
  Incredible Machines, and 16–58% for crawlers (presets and procedural
  rules surviving at 7); Caterpillars takes 5–10% at scale 3–6 (a few
  sparse clusters), on the full grid or, on half its rolls, a centred box
  of half the grid's area. An inverted seed flips the density. Visuals
  show the bodies only: Refractory (the tail) always, with Age on three
  rolls in four, and never Trails, which turned Star Wars into Traces and
  made every board chaotic. Recipes favour head-to-tail contrast
  (Polarity, Heatmap, Ember, Flare/Echo, Divergence); Burn-in and
  Afterimage (trail-led) and Scan and Contour are off. Waves and Worms
  weight only compositions with Refractory, so a roll that keeps a binary
  rule moves each weight to the same layers without it (Age + Refractory
  to Age).

Worm survey (2026-11-28, offline, 384×216, three trials, steps 500 and
1,000; bodies are 8-connected live and refractory cells, a worm one at least
20 cells long and 8 times as long as wide, length from the perimeter so
curved bodies count): Star Wars kept 2–5 worms per 10,000 cells, mean 80–100
cells long, from 8–12% noise, thinning to a few short ones from 4%; Sticks
5–12 worms 110–170 cells long from 8–24%, knotting into a network from 34%;
Incredible Machines 2–6 worms 40–55 cells long from 12–34%, nearly dying
from 4–8%; Worms and Rake crowds of 37–61-cell crawlers at any density. Every
B2/S3456 rule with birth at 2, 2 and 7, or 2 and 8 kept long worms from
8–14% noise at 6, 7, and 8 states. Caterpillars churned from fine noise,
but from the app's noise at 4–12% and scale 3–6 (a few sparse clusters)
grew long striped caterpillars with right-angle turns: 2–5 per 10,000
cells, 60–200 cells long, over 80% of live cells, through step 1,000; a
centred box of half the grid's area grew about half as many. Transers'
lines were too few, and Living on the Edge, Wanderers, SoftFreeze, and
Prairie on Fire passed the length test as churning blobs. The earlier Worms
focus (2026-11-26) measured crawling, so only Worms and Rake qualified, and
was dropped as too narrow.
- **Microbes (2D):** separate living bodies, not land and sea: amoebas,
  bacterial colonies, and walled cells with busy insides that roam, grow,
  and merge. Curated anchors are a list (`rule.curatedPresetIds`): Amoeba
  and Dance (ragged roaming colonies), Bacteria (round colonies that grow
  and merge), Diamoeba (solid amoebas), Lava and Walled Cities (walled cells
  and rods), and Gems (round grainy cells); curated picks take Lava, the
  one Generations preset, as often as each binary one. Procedural is the
  `microbes` profile, walled cells modelled on Walled Cities and Lava (birth
  at 4 and 5, sometimes 6, 7, or 8; survival at 2 to 5, sometimes 0, 1, 6,
  or 8, rarely 7), binary or 3 to 8 states. Moore 8 only; Variations are
  off. Seeds are a few clusters of noise on the full grid without mutation
  (`seed.microbes`), by Region A's rule: fine noise floods or dies under
  most of these rules. Visuals lead with Age, with Refractory where the
  rule has it, and never Trails; recipes are smooth and looping, as for
  Organic, with Wake's ring behind growing colonies. Region layouts are
  organic, as for Organic. Organic shares the soft-bodied presets (Amoeba,
  Dance, Bacteria, Diamoeba) with seeds and looks of its own (see Organic).

Microbe survey (2026-11-28, offline, 320×180, 900–1,000 steps): every preset
in every neighbourhood from fine noise (10–50%) and clustered noise (15–35%
at scale 6–8). Bodies were measured on 4×4-cell blocks (busy with 5+ live
cells) so grainy bodies count; a board passed with at least one blob of 5+
blocks per 10,000 cells, no blob over 30% of the grid, 3–60% occupied, and
2–60% of busy blocks changing over 10 steps. Renders kept Amoeba, Dance,
Bacteria, Diamoeba, Lava, Walled Cities, Gems, and Nova, but Nova's glowing
blobs looked too static in the app and were dropped; Virus boils, Never
Happy freezes, Castles, Shoots and Roots, and Geology flood or fade, and
Pictures' bodies are rectangles. Moore 24's Minibugs and Pigs died from
every seed. A random Moore 8 search (720 rules, births from 3 or 4) found
microbe boards only with birth at 4 and 5 and survival around 2 to 5; the
profile built on that kept separate cells in 81% of 150 rolls from 22–28%
noise at scale 8. Seed ranges per preset are in `seed.microbes`.

- **Specimens (2D):** hand-picked catalogue patterns, each staged on its
  own rule with a look of its own. The specimens are a table keyed by
  specimen ([specimens.ts](../../constants/specimens.ts)), so one pattern
  could back several and a pattern's specimens are found by its ID. Each
  entry names its pattern, a weight, a staging, and optionally a look;
  families share a builder (`gunSpecimen`, `pufferSpecimen`,
  `spaceshipSpecimen`: the pattern at the trailing edge with the family's
  look), and unique specimens are written out. So far: the Gosper glider
  gun and LWSS gun 1 (gun family), the Pseudo-p34 gun (the gun look,
  centred), the Pi-fuse puffer (puffer family), the Wing spaceship
  and the Dragon (spaceship family), Spacefiller, Snake square
  oscillators, Steeplechase, the 2D replicator, Ebb & Flow, and Lava. The
  sqrt Replicator shares
  the 2D replicator's look but has weight 0, kept out of rolls for
  standalone use later.
  A Specimens roll chooses its specimen first
  ([specimenRandomizer.ts](specimenRandomizer.ts)): the kept seed's when
  Seed or Seed mode is locked, otherwise one by weight among those that
  fit the grid, the kept rule (Rule locked), and the kept neighbourhood.
  A specimen fits the grid when one of its eight rotations and reflections
  does, with its trailing margin (a single copy, for a fleet); a roll never
  resizes the grid, so a specimen larger than the grid sits out, and a
  selected one that does not fit makes the roll use Random (reason
  `grid`). Its rule, seed, and look then all follow that specimen. Staging rolls one
  of the eight rotations and reflections that fit: `centre` places the
  pattern on the grid centre, turned so a growth `axis` (the file axis it
  grows along, measured offline) runs along the long side when it has one;
  `trailing-edge` sets it against the edges behind its heading (the way
  its stream or body travels in the file's orientation, measured offline),
  2–6% of the shorter side in and at least 4 cells
  (`specimens.edgeMarginRange`, `minimumEdgeMargin`), an orthogonal
  heading along the long side when it can, and a diagonal one slid along
  the long side by up to the sides' difference, so its stream crosses the
  grid. A trailing-edge `fleet` stages a line of copies flying in
  formation, placed as one box: a row or a column across the heading
  (either, for a diagonal heading), 1 to as many copies as fit along that
  side less the minimum edge margin (rolled evenly), `gapRange` cells
  apart as far as fits, written as the fixed pattern's repeat placement
  (one row or column). The seed is a fixed pattern (seed mode Fixed) with
  a fresh seed value and a None, Noise, or Radial age stamp
  (`specimens.ageStampWeights`, or the specimen's own `ageStampWeights`).
  A specimen's look sets its composition and recipe weights and its preset
  chance, and may list its own presets, rolled evenly (variants included);
  a rolled preset of its own brings its own layers, unless the look's
  presets follow it (`presetsFollowLook`): then every preset keeps only its
  colours and takes the rolled layers and the pinned Age loop and Trails
  (from the preset's Trails swatches), locks still holding. It may also pin
  the trail length (`trailLengthRange`): rolled in that range, unlooped,
  and never scaled with the grid; and the Trails style (`trailStyle`),
  drawn from the roll's own Trails swatches in place of the recipe's
  (generated looks only); and Age or Trails always looping (`ageLoop`,
  `trailLoop`, generated looks, the loop locks still holding; a Trails loop
  overrides a pinned length's unlooped Trails). Pinned parts apply inside the
  look's generation, before Refractory reads the trails, and a lineage
  tonal look keeps the pinned Age loop and trail length (its Trails style
  stays tonal). Recipe and gradient shuffles ignore the focus, so they
  ignore pins too. With Alive off, Specimens rolls leave out Base only,
  which would draw nothing. A specimen with weight 0 never rolls, loads up
  front, or shows in the Specimen selector (`ROLLING_SPECIMEN_IDS`), and a
  Specimens roll never rolls a rule of its own. The guns share `GUN_LOOK`:
  Age 40, Age + Trails 30, Base only 30, and no presets, so every roll
  brings fresh colours (Loop/Fade leads Age, so 1,200 store rolls per gun
  came out Age 44–45%, Age + Trails 34–35%, Base only 21%). A gun's
  gliders and spaceships rebuild their cells every step or two, so each
  shows Age's first colour, and only recipes whose Age never starts near the background roll:
  Loop/Fade, Tide, Plasma, Flare/Echo, and Divergence. Over 300 fresh looks
  per recipe (first Age stop against the background), those stayed above a
  contrast of 1.5 (all but Plasma above 2); Cycle (Pulse), Scan, and
  Contour (Streak) start on the background, Rise/Fall, Burn-in, Wake, and
  Terrace did 83–88% of the time, and Polarity, Heatmap, and Ember 19–27%.
  Each gun pins its own unscaled Trails length (`gunSpecimen`), short
  enough that a tail fades before the next glider or spaceship arrives.
  Gliders leave the Gosper gun 30 steps apart at a cell every 4 steps, so
  trails over about 25 steps merged the stream into a band; trails of
  10–20 steps leave a 3–5 cell tail behind each glider. LWSS gun 1's
  spaceships pass a cell every 46 steps at a cell every 2, so 24–40 steps
  leave a 12–20 cell tail (46 or more would join the lane into a band).
  Only a Fade reads as a tail at these lengths (the recipes' Pulse, Flow,
  and Shift trails flash or hold), so gun Trails always fade from the
  roll's Trails swatches to the background (400 checked rolls: each started on a Trails swatch at
  a contrast of at least 2.8). Guns stage as a fleet 16–46 cells apart,
  each stream in its own lane (offline, Gosper, in its file's
  orientation): side by side they stayed intact 2 or more cells apart,
  but stacked, a gun's stream crossed the gun below it under 16 cells
  apart; from 16 every gun held through 1,500 steps (a row of 7 and a
  column of 8 on 384×216), and six staged fleets matched their guns run
  one at a time through 900 steps. The Gosper gun rolls 1–15 in a row or
  1–9 in a column on 384×216 (fewer turned so the line runs along its
  36-cell side). LWSS gun 1 (Life, 40×42) fires a lightweight spaceship
  every 46 steps at c/2, along the grid's long side, as 1–3 guns on
  384×216 (offline): on a bounded grid the spaceships break on the far
  edge into a stream of gliders heading back down-left (in the file's
  orientation) to the next edge, about 175 churning cells that never
  spread up or toward the gun, which held through 4,000 steps. In a
  column each gun's gliders cut the stream below it short near the far
  edge, settling into a repeating crossing; every gun held through 3,000
  steps (columns from 8 cells apart), and the crossing looked the same at
  5,000. The Pseudo-p34 gun (Life, 243×157, 2,445 cells) is a machine
  whose glider stream runs inside it and ends on an oscillator at its
  bottom edge, so nothing leaves (offline: no cell lived outside its box
  in 1,500 steps). It repeats every 102 steps; 63% of its live cells never
  change, so its frame ages to Age's end, while 17% of its box keeps
  moving, gliders every 34 steps among them. It stands centred with
  `GUN_LOOK` and 10–20 step Trails, as for the Gosper gun, and rolls only
  on a grid at least 243 by 157 in some orientation (384×216: the four
  orientations that keep it wide; 242×157 and 240×135: never).
  The puffers share `PUFFER_LOOK`, with the same bright-start recipes:
  Age 65%, Base only 20%, Age + Trails 15%, no presets, and Age lengths
  from the recipe, scaled with the grid. The Pi-fuse puffer (offline,
  Life) moves half a cell per step and lays two dotted fuse lines that a
  burn eats from behind at 0.3 cells per step, so a fuse dot lives about
  1.3 steps per cell from the start and Age draws the fuse young to old.
  It travels alone, so its trails are longer: a 40–160 step Fade (a 20–80
  cell tail), still rare, since the burn spans the whole engine and long
  recipe trails would fill a wide band. Staged on the grid's long side and
  centred across, it crosses 384 cells in about 750 steps, crashes into
  the far edge, and settles into a still pile of about 190 cells by step
  1,300; on a grid shorter than its 87 cells it runs along the short side.
  The spaceships share `SPACESHIP_LOOK` and stage as a fleet
  (`spaceshipSpecimen`), 8–46 cells apart. They leave nothing behind and
  rebuild their cells every few steps, so they take the bright-start
  recipes. Copies never interacted a cell or more apart, and in a line each
  flies its own lane, so none crashes into another's wreck (offline: a row
  of 16 Wings left 536 still cells along the edges; a full grid of Wings
  piled into each other's wrecks and churned). A ship moving at c/n draws
  an L/n-cell tail from a Trails length of L steps, so each ship pins its
  own unscaled Fade, one to two ship lengths. Base only, Age, Trails, and
  Age + Trails roll about evenly (Base only and Age show the ship's
  shape): Loop/Fade, a quarter of these recipes, leads Age and only rolls
  the Age layers, so Base only and Trails weigh 34 and the Age layers 16.
  No presets. The Wing spaceship (Life, 23×23, heading up-left in its
  file) flies diagonally at c/4 (offline, 384×216): 72 or 76 cells, none
  past 5 steps old, crossing the grid in about 740 steps and crashing at
  the far edge into about 40 still cells; 1–12 in a row or 1–7 in a
  column, a single ship about one roll in eight; Trails 90–190 steps. The
  Dragon (Life, 29×18, heading left) flies at c/6 along the long side:
  102–140 cells, none past 10 steps old, crossing 384 cells in about 2,080
  steps and crashing into 30–80 still cells; 1–8 in a column, a single
  ship one roll in eight; Trails 175–350 steps (600 store rolls each:
  each layer set 20–28%, Trails in range, unlooped, fading to the
  background).
  Spacefiller grows a still, striped diamond from the centre (offline,
  Life, 384×216): about half a cell per step each way, about 23% of its
  cells live and only 4–11% of those changing per step, so each cell keeps
  the age the diamond reached it at. Its look loops Age (`ageLoop`), so
  diamond rings move outward through the stripes (a loop of L steps puts
  rings about L/2 cells apart), with recipe lengths scaled with the grid:
  Age 75%, Base only 15%, Age + Trails 10%, no presets, recipes Cycle,
  Loop/Fade, Tide, Plasma, Scan, and Contour. Cycle, Scan, and Contour
  start Age near the background, so the growing edge is dim for a few
  steps; Plasma's held form loops with a seam when pinned. Its tips reach
  the short sides around step 200 and the long ones around 340, and it then
  breaks down into sparse, still-active ash (3–4% of the grid by step 600).
  Snake square oscillators (Snake rule, 255×91, centred) run on the spot
  forever (offline, 384×216, 10,000 steps): the box never grows or
  empties, its oscillators repeat every 12, 60, and 3,948 steps and the
  three large squares not within 12,000. About 55% of busy cells are dying,
  a 4-step tail behind every snake, and live ages split: half under 6 steps
  (the moving snakes), a quarter over about 25, and a tenth 100–280 (held
  segments). Every layer reads, alone or combined, so its look spreads over
  all eight compositions, but Age shows the oscillation (snakes young, held
  segments old) and leads, in about two thirds of rolls, with Base only
  least; a quarter of rolls are a preset from the whole library (taking the
  rolled layers). Half the live cells show Age's first colour, so recipes
  that start Age near the background are off and Polarity, Heatmap, and
  Ember roll less. It
  needs a grid at least 255 by 91 in some orientation.
  Steeplechase (Star Wars rule, 137×58, centred) repeats every 20 steps in
  place (offline, 4,000 steps): 420 live wall cells never change, and about
  50 ship cells each live one step, so in Age every ship is the first
  colour, with a 2-step dying tail. The walls share one age, so its look
  loops Age (unlooped, they settle on the last colour), and its own age
  stamps favour Radial (half, Noise and None a quarter each), sweeping
  rings out across the walls. The walls pass every Age stop, so only
  recipes whose looped Age stays off the background roll: Tide and Plasma
  (never under a contrast of 1.5 in 300 looks), Loop/Fade and Divergence
  (4–5%); Flare/Echo, Ember, and Cycle always reach it, and Polarity and
  Heatmap half the time. Most lane cells see a ship every 20 steps (4–12
  near the turns), so trails restart before long ones fade and would show
  as still bars: Trails are a 12–32 step Fade, a streak behind each ship
  or a ramp sweeping the lane. Layers spread near evenly (Base only 8, Age
  14, the rest 13). A third of rolls are its own presets, the library's
  looping ones that never near the background (Digital Rain, Aurora Loop,
  Solar Current, Spectrum Plasma, Vaporwave, Ocean Current), following the
  look (600 store rolls: Age always looped, Trails 12–32 steps unlooped
  and fading to the background, presets included).
  The replicators share `REPLICATOR_LOOK`. The 2D replicator (B3578/S23,
  7×7, centred) grows outward as a fractal square of copies, about a third
  of a cell per step each way (offline, 384×216): about 1% of the grid
  live, none past 3 steps old, behind them blocks quiet for 64–127 steps.
  It reaches the short sides around step 330 and the long ones around 580;
  by step 1,000 the inside is a diagonal lattice of bands quiet for
  128–512+ steps, while churning debris spreads in from the edges (about
  10% of the grid live by step 4,000, some of it still for hundreds of
  steps). The sqrt Replicator (B36/S245, 3×19, `axis: 'x'`, centred, weight
  0) grows sideways as a band 20–27 cells tall: 74 cells wide at step
  1,000, 130 at 2,000, 188 at 6,000, so it stays clear of the edges for
  tens of thousands of steps, 50–450 cells live, none past about 9 steps
  old. Both leave a mosaic of copied blocks that went quiet at different
  times. Their Trails always loop (`trailLoop`), so each quiet block cycles
  at its own phase instead of holding the last colour. Trails lead: Age +
  Trails 50, Trails 30, Base only and Age 10 each, no Refractory (two
  states). Over
  300 looks per recipe, Tide's Trails always loop seamlessly and never
  near the background, Plasma's half the time (its other form loops with
  a seam once pinned), Flare/Echo's always, from and to the background (an
  echo), and Afterimage's rings start and end on it: Tide 0.35, Plasma
  0.3, Flare/Echo 0.2, Afterimage 0.15. Every other recipe ends its Trails
  on the background or seams, and Cycle starts Age on it, hiding the young
  live cells. 30% of rolls are a library preset with seamless looping
  Trails and a bright Age start (Spectrum Plasma, Vaporwave, Ocean
  Current, Starburst Echo), bringing its own Age + Trails layers (600 2D
  replicator store rolls: Trails always looped, 30% presets, Age + Trails
  68% with presets).
  Ebb & Flow (B36/S012478/C18, 12×15, centred) grows into an octagon of
  constant churn (offline, 384×216): about 0.03 cells per step each way,
  194×201 at step 3,000, so it reaches the short side around step 3,200.
  About two thirds of its busy cells are refractory, live cells are about
  10 steps old at the median (p90 about 35), and a cell dies again within
  32 steps (60% of deaths) or 33–128 (40%). Every layer shows something,
  so every composition rolls, Trails and Age + Trails most (Age + Trails
  30, Trails 25, all layers 12, Refractory + Trails 10, Age 7, Age +
  Refractory 6, Base only and Refractory 5). Trails are always a short
  Fade, 8–12 steps on every grid (`trailLengthRange`, `trailStyle`), from
  the roll's own Trails swatches: bolts flickering along the live cells,
  where longer or other-style recipe trails fill the churn. Its recipes
  are the Specimens focus's own, and 15% of rolls are any library preset
  following the look (1,200 store rolls: Age + Trails 34%, Trails 23%, all
  layers 16%, the rest 3–8% each; presets 14%; Trails 8–12 steps,
  unlooped, fading to the background, presets included).
  Every specimen has its own look; the focus's own weights serve only a
  Specimens shuffle on a board without a specimen.
  Lava rolls one of its three presets half the time (Lava, and
  its variants Magma and Cooling Flow, marked `listedOnly` so only the
  Lava specimen and Rivers' lava roll them; Lava itself is also an Ember
  preset anywhere), and otherwise recipes that suit
  frames filling with churning lava, lava-like or not: looping Age
  (Plasma, Loop/Fade, Tide, Cycle), Wake, Heatmap, and Ember, mostly over
  Age with Refractory; trail-led recipes and Scan, Contour, and Terrace
  are off. Rolls pick only from loaded payloads, so the randomizer loads
  the specimens when it starts. A roll that cannot stage one uses Random,
  Any leaves Specimens out, and the Focus note says why: regions are on (a
  pattern runs on Region A's rule only; a full roll first ends a Regions
  roll's temporary regions), a kept rule no specimen uses (Seed and Visual
  rolls always keep the rule), a kept seed that is not a specimen (Seed or
  Seed mode locked in a full roll, Seed mode in a Seed roll, always in a
  Visual roll), or none fitting the grid. Rule rolls would break any
  specimen, so under Specimens they use Random. The Randomizer screen's
  Seed section has a Randomize specimen selector (Any or one specimen,
  persisted as `strategies.specimen`) whose shuffle rolls the whole board
  as that specimen, respecting locks, or Random on a board that cannot
  stage it, and a note under it says why; its label names the last one
  staged (`lastUsedSpecimen`, session only). Availability counts only
  loaded payloads, so the Focus note, section labels, and this note
  re-check when a pattern load finishes. A full or Seed roll that sets the
  seed cancels a fixed pattern still loading from the Seed panel, which
  would otherwise replace the rolled seed when it lands.

Gosper gun check (2026-11-30, offline Life, gun in a corner of 384×216, 3,000
steps): on a bounded grid each glider vanishes at the far edge and the gun
stays intact; on a wrapped grid the stream crosses the edges and piles up,
and the gun was still intact at step 3,000. Staged by the store's code on
384×216, 216×384, 256×256, 640×360, and 60×60 (40 rolls each, all eight
transforms), every gun stayed intact and its stream crossed the grid.

Lava check (2026-11-30, offline Lava rule from its catalogue seed, centred
on 384×216, 3,000 steps): half the live cells stay under 25 steps old, 45%
of busy cells are refractory, the seed walls never die, and the fill
covers about 70% of the shapes' box by step 1,500 and then keeps churning.
Its presets put fresh lava white-yellow to orange, older red, the walls a
dark crust, and refractory cells smouldering orange to black. It needs a
grid of at least 242×140 (140×242 rotated); a 240×135 grid rolls the gun
only.

Bloom at 256×144, 500 steps (1,452 runs, every `blooming` preset from every
former seed preset in square and wide boxes): rules that birth from three
neighbours mostly stalled within a few cells from bullseyes, frames, filled
shapes, starbursts, and crosses, and from square boxes 4–7 cells across.
From the growth seeds in wide boxes the Life without Death family grew 83–100%
of the time, Coagulations 96%, and Coral 71% (83% from dense noise and
clusters); H-trees and B1/S1/C5 grew from every seed. Spiral and Polygonal
Growth (33%) and B2/S34568/C10 (21%) lost the `blooming` tag, and so did
B1/S1/C5: it grows from anything but churns forever rather than blooming.
The November behaviour survey ([research note](../../../docs/ca-rule-pattern-research/behaviour-survey-2026-11.md))
added Bugs and Slow Blob to `blooming` (from the growth seeds in wide boxes
Slow Blob grew 96% of the time; Bugs 100% from dense noise and clusters but
42% from balanced noise) and Mazectric with Mice and Land Rush to `maze`.
Maze seeds at 256×144 (1,440 runs, every maze preset from every Maze seed
with its random region and mutation): 92–100% grew except Maze from diamond
frames (67%) and B2/S2345 from large tiles (58%) and block meshes (83%),
which those rules now skip. Through the store at 256×144, Bloom grew in 148
of 150 rolls and Maze in 146 of 150 before the skips and 149 after.

Geometric: a rule-space search grew 3,190 random Moore 8 rules from a point,
a plus, and a 3×3 square on the centre of an odd 257×145 grid for 400 steps.
Order is the deflate size of one quadrant of the picture's bounding box
over the same cells shuffled (a quadrant, since mirror symmetry otherwise
makes symmetric noise compress); crisp pictures score under 0.5, mandalas
0.5–0.78, and symmetric noise 0.85–1. About one random rule in ten grew a
crisp picture or a mandala; the octagon, diamond, and carpet families
85–100%. Through the store (Prefer curated rules off, 120 rolls each on
385×217, 384×216, and 385×216), every seed was exactly mirror-symmetric,
and 88 of 99, 79 of 92, and 82 of 94 rolls grew a crisp picture or a
mandala, leaving out the parity presets and 9:43 at Knight, which the
measure reads as flicker (9:43 grows slowly and churns inside its
diamonds). Diamonds missed most (plain stripe fills); Solid islands grow
amongst static, Virus, Magnezones, SnowLife, and B2/S2345 lost the tag
after filling solid, stalling, or churning from these seeds. With Prefer
curated rules on (384×216), 67 of 70 measurable rolls did. A large-seed
survey (3,300 runs: the tagged presets and 54 generated rules from
centred seeds 1 cell thick on 385×217 and 384×216, 400 steps) found single
outlines good 85–96% of the time (smaller ones crisper), nested rectangles
87–90%, a mesh in a centred box 94%, full-grid meshes 58–83% (wallpaper
tilings), nested diamonds 80% and ellipses 60–69% by the measure but fine
noise by eye. With large seeds in the mix, store rolls (same grids, Prefer
curated rules off) grew a crisp picture or a mandala 90 of 101, 85 of 94,
and 81 of 96 times (large seeds alone 77 of 90 outlines, 25 of 27 nested,
26 of 29 meshes), and 51 of 55 with Prefer curated rules on; every seed was
mirror-symmetric. Circuit Genesis alone (39 centred seeds on both grids)
grew crisp pictures from every tiny shape, rectangle outline, nested
rectangles, a centre cross, meshes 24–64 apart, and bars in a box; bars
across the grid and single lines fill it with regular stripes (plain by
the measure, but good in the app); large diamonds grew busy mandalas.

Survey hit rates at 384×216 (scratch surveys; the measures are strict and miss
some boards a viewer would accept): Maze 93–95%; Traces 57% with Prefer curated
rules on and 47% with it off; Circuit about 84% of rolls neither flood nor die
out; Islands (385×217, Prefer curated rules off, neighbourhood kept on Moore 8):
no roll lost a side by 1,000 steps, and of 91 domain-rule rolls 81 kept three or
more islands or lakes (or two) at 500 steps and 75 at 1,000, counting pieces
over 0.5% of the grid (Anneal 34 of 37, Day & Night 37 of 41, Holstein 4 of 13;
with a free neighbourhood 61 of 89); Waves 90 of 120 pass the wave measure (generated rules 34
of 38), and most misses are Fireworks and Spirals rolls that read as waves but
fall under its thresholds; 3 died out. Structured varies widely by design. A
Structured seed survey (9 Geometric presets, 30 generated Geometric rules, and
20 other Moore 8 presets on 80 seeds varied in thickness, gap, and repeats,
385×217, 400 steps) found Geometric rules growing a crisp picture or a mandala
on 50–93% of seeds (outlines 90–94%, nested rectangles at gaps of 10 or more
91%, bars 40–60%) against about 20% for other presets, which did no worse on
the new seeds; rules without birth at 3 barely grew from lines, meshes, and
tiles. Through the store (385×217, Prefer curated rules off, 240 rolls), the
share of rolls growing a crisp picture or a mandala rose from 44 to 109 with
the Geometric blend and varied seeds, and rolls that never grew fell from 65 to
33 (31 of 60 on 384×216, 33 of 60 with Prefer curated rules on).
With the Kaleidoscope and Organic blends (385×217, Prefer curated rules on,
2026-11-27): of 150 Kaleidoscope rolls, all symmetric, Geometric presets
grew a crisp picture or a mandala on 45 of 67 and other presets on 14 of 83
(with box seeds, Geometric presets on 23 of 26 boxed and 25 of 36 full-grid
rolls, other presets on 7 of 88, all symmetric);
of 120 Organic rolls, domain rules kept land and sea shapes at step 1,000 on
29 of 41 and other rules on 8 of 79. The figures that follow predate the
blends.
Kaleidoscope: all 144 rolls stayed symmetric; 44 churned, 47 settled or
went quiet, 41 died out, and 12 filled. Organic: of 96 rolls, 37 churned, 42
settled or went quiet, 11 died out, and 6 filled. Volume at 40³ and 41³, 200
steps (128 rolls each): Kaleidoscope boards all stayed symmetric; 61 churned, 1
settled, 43 died out, and 23 filled. Organic: 85 churned, 5 settled, 25 died
out, and 13 filled. With the same 60 rule draws on each shape, a filled box died
out 50 times and the other shapes 15 to 28 times. Crystal at 48³ and 49³, 80
steps, Prefer curated rules off: of 72 rolls, 69 grew a crystal that froze, 1
grew a solid block, and 2 were still growing; every board stayed symmetric. Von
Neumann 6 Crystal Growth (B1/S12) died from a single cell and kept changing from
larger seeds, so it is not tagged. With Prefer curated rules on, 56 of 60 rolls
froze into one of the six tagged crystals and 4 (Smooth Crystal) were still
filling in at 80 steps. In these crystals births at 5 or 6 neighbours never
fire, so B15 and B16 grow B1's crystal; B126, B145, and B146 look like Faceted,
Block, and Etched and were left out. Bursts at 40³ and 41³, 400 steps: with
Prefer curated rules off, 56 of 60 rolls kept bursting, 3 kept firing with a
shallower lull between bursts, and 1 (Octahedral Bursts from a sparse 22³ box)
died; with it on, all 30 kept bursting. Any then picked each Volume focus about
one Randomize in six (before Fractals). With the seed families: 115 of 120 rolls kept bursting
with Prefer curated rules off (27 on symmetric shapes, 26 of them bursting and
all still symmetric at 400 steps) and 79 of 80 with it on (11 on shapes, 10
bursting). Before the rule check, shapes died in about two rolls in five.
Fractals at 32³, 33³, 64³, and 65³: all 60 rolls with Prefer curated rules off
and 39 of 40 with it on looped (the miss, a mutated noise blob that came out
empty, led to unmutated blobs; 80 of 80 then looped), and every shape seed
stayed symmetric. Short trails kept the volume about 20% full and 40% see-
through. Any picked Fractals about one Randomize in seven at 64³ and never at
40³ or with wrap.

## Rules and regions

[Rule generation](../../simulation/rules/README.md) selects neighbourhood ->
state family -> preset after eligibility filtering. State-count bands and
domain-specific mutation stay Rule-owned. Volume variation-profile weights are
independent of procedural weights.

With 2D regions enabled, global randomization independently generates both
unlocked rules from the Focus and curated preference; Region B has a separate
lock and a short retry when it exactly matches A. Rule-section randomization
targets A. The layout lock protects the whole selector. Layout rolls preserve
inversion, except Regions, whose pairing sets which side is A. Each focus
picks a layout by `region.layoutWeights`, then rolls its settings from the
general ranges in [regionRandomizer.ts](regionRandomizer.ts), narrowed for
a few focuses by `region.layoutRanges`:

- Random: every layout evenly.
- Structured, Geometric, Kaleidoscope: centred, non-organic layouts.
  Structured leans to rings, bands, and spokes and is centred 90% of the
  time. Geometric and Kaleidoscope are always centred and keep the
  picture's symmetry: a band or bands only at 0° or 90°, and Kaleidoscope's
  spokes an even count, untwisted, rotated by whole half-wedges.
- Organic, Microbes, Islands, Waves: clustered noise, marble, and cracks
  first, then soft waves, ellipses, and rings.
- Maze: non-organic layouts, cracks most of all; Bloom: every layout, with
  radial repeats and cracks weighted up. Cracks give both a river-like
  look.
- Circuit: straight, rectangular layouts and cracks (bands, rectangles,
  diamonds, cracks first), no organic ones but cracks.
- Traces: large divisions and areas (lines and ellipses first), no fine
  repeats or cracks, so trails have room.
- Worms: areas, waves, bands, and spokes, no rings or cracks, so worms
  have room to crawl.

The layout survey (2026-11-29, offline, 241×141, boards rolled by the store
and stepped 300–500 steps) judged a board good when both regions held a
pattern and differed visibly. Over 12 boards per layout, Circuit did best
on bands, rectangles, diamonds, and cracks and worst on marble and clustered
noise; Traces left one region empty on most fine repeats and cracks; Worms
held two distinct regions on only 1–2 of 12 rings and cracks boards. Crack
size (scale 0.1–0.4, thickness 0.04–0.16, Maze and Bloom) and ring or band
spacing (0.08–0.35, the centred focuses) made no consistent difference, so
those keep the general ranges. Which two rules a board rolls matters more
than its layout.
Global and Visual section rolls also roll Region B's composition while
regions are on, unless its own lock holds it (the Composition lock is Region
A's). On `region.ownCompositionChance` of rolls (a half; Random about a third)
B takes its own layers from the focus's composition weights, among those that
differ from A's and suit B's own state count; otherwise it matches A. A's
composition filters Refractory by A's own state count, so a C2 Region A never
rolls an empty Refractory layer. Trail onset stays shared and, when B shows
its own layers, is rolled from the layers either region shows. Lineage tonal
rolls leave Region B's composition as it is.

## Visuals and ownership

[Visual generators](../../visual/README.md) own colors and family context.
Composition eligibility filters out unavailable C2 Refractory recipes before
weighting. Composition/Onset/timing locks retain their separate boundaries;
explicit styles and Active recipe retain their bypasses. Age and Trails
each have a Palette lock (both instruments) that keeps the layer's four
swatches through full and section rolls, Recipe shuffles, and Active
recipe rerolls, and makes the layer's style shuffles draw from them
([palette](../../visual/README.md#palette)); Force Randomize ignores them like
every lock.

Global and section rolls pick the recipe from their focus's
`familyStrategyWeights`; the recipe generates its own timing. With lineage
colours they pick a tonal recipe from the same weights, a recipe without a
tonal version adding its weight to the one it folds into
([tonal looks](../../visual/README.md)), or Contrast with
`tonal.contrastChance`; the look's lead layer (or both layers) sets the base
composition. Recipe shuffles use
`recipeShuffleWeights` for 'any': every recipe at even weight, whatever the
focus; Tonal shuffles use them too, plus the Contrast chance. Each focus leans toward
the recipes its patterns show best, as the comments beside its weights say:
Maze and Bloom (separate records) loop age and add Scan, Contour, and Wake;
Circuit and Structured favour crisp sweeps and Terrace; Traces favours Ember
and Afterimage; Organic favours looping styles and Tide; Islands mixes those
with Terrace and Contour; Waves favours Wake and Afterimage; Geometric loops
age and adds Scan, Contour, and Terrace. Scan and Contour (streaks and birth
lines) roll only in focuses whose patterns hold still (2D Maze, Bloom,
Circuit, Geometric, Islands (Contour only), Structured; Volume Crystal,
Structured), never in Random rolls, where they
mostly flicker. A recipe whose look rests on one layer (its `lead`: Age for
Loop/Fade, Scan, Contour, and Wake; Trails for Burn-in and Afterimage) narrows
the composition roll to those that show that layer, among the compositions the
focus weights; if the focus weights none, any composition can roll. Focuses
whose compositions never show a layer give its lead recipes no weight (Volume
Bursts has no trails, so no Burn-in or Afterimage).

Global and Visual section rolls apply a [visual
preset](../../visual/README.md#profiles-presets-and-composition) instead of
generating a look with each focus's `presetChance` (one roll in five; Random
one in ten), and never while the Background lock or a Palette lock keeps
colors. A preset rolls by its recipe's weight in the focus, shared among that
recipe's presets so recipes with many presets roll no more often, times the
focus's `presetBoosts` for presets that suit it (Digital Rain on Traces, neon
lines on Maze and Circuit). The focus still rolls the composition (keeping the
preset recipe's lead layer); the preset brings its Background, Alive color,
gradients, loops, and lengths at the grid's full scale, keeping length and loop
locks. Its rebuilt palette and recipe become the generation context, and the
Recipe summary names the preset ("Active: Rise/Fall · Blood on Snow") while its
gradients still show. Recipe shuffles never roll presets.

Cell sizing (2D and Volume) and 2.5D heights read the same per-cell phase as
the gradients, so every visual roll that changes a layer's gradient, its loop,
or the background carries that layer's sizing and height mode with it
([sizingFollow.ts](sizingFollow.ts)): full and Force Randomize, Visual section
rolls, Recipe and Tonal style shuffles, and each layer's gradient and
colour shuffles. A looping Living or Trails gradient pulses, with no snap
where the phase wraps. A holding one follows its shape against the background
([gradientBackgroundShape.ts](../../visual/gradientBackgroundShape.ts),
sampled at nine points, weighted RGB distance): moving away from it grows,
toward it shrinks, rising from it and falling back pulses, and anything else
(including a dip between two vivid ends) stays fixed. Refractory never loops
and has no Pulse, so a swelling refractory gradient stays fixed. Surveyed on
the recipes and layer shuffles, Rise reads as Grow, Fade as Shrink,
Ring and Burn-in as Pulse, Shift mostly as Fixed (sometimes Shrink), and
Polarity and Heatmap split by their colours. Pulse, Streak, and Flow loop, so
they pulse; held by a loop lock, a streak window that falls between the
samples (about two streaks in five) stays fixed.
Only modes change; min and max stay the user's. Cell sizing follows only while
it is on; heights always follow, since they are on by default. Separate
Sizing and Heights locks (2D; Volume has Sizing only, and no heights) keep
them, and Force Randomize ignores them like every lock.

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
keeps current lengths, and snapshots keep theirs. 2D visual presets and the
startup look are written for the same reference grid and always take the full
scale ([presets](../../visual/README.md#profiles-presets-and-composition)).
The shared visual helpers require the scale, so a new 2D roll cannot
skip it; Volume passes 1.

Configuration is developer-facing static data, excluded from store, snapshot,
generation context, persistence, and UI. Locks, fallbacks, and generation stay
in their domain modules. Local color texture, gradient distribution/topology,
minor mutation branches, and geometry stay beside their algorithms. Startup
profile selection is separate from runtime tuning.
