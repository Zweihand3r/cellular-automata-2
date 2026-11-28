# Moore 8 behaviour survey (November 2026)

Dated research for re-sorting the 2D randomizer focuses. It records what every
Moore 8 preset does from two seeds, which presets suit each existing focus,
and candidates for new focuses. Recommendations describe this survey, not
current implementation requirements; promote reviewed findings into runtime
data and the [randomizer README](../../src/state/randomizer/README.md).

## Method

A CPU copy of the 2D rule step (`ruleStepCore.ts`: outer-totalistic B/S/C,
Generations refractory countdown, no regions, no wrap) ran every Moore 8
catalogue preset (155) on a 384×216 grid for 600 steps, two trials per seed,
with seeds built by the app's own seed code:

- **Box seed:** a centred square noise box 10% of the shorter grid side across
  (22 cells), 55% density, the setup used for the hand review that prompted
  this survey.
- **Full seed:** full-grid noise at 34% (Balanced Random's density).

Measures (box seed): **growth**, the share of the grid within two cells of any
cell that was ever alive, at steps 100, 300, and 600. Measures (both seeds, at
step 600 or when the grid stopped changing): **alive** and **refractory**
share, **activity** (cells changing per step over the last 150 steps), and
**period** (smallest repeat of the whole grid up to 60 steps; `-` none). Shape
of the live cells (full seed): cluster **count** and **mean size**
(8-connected), **elongation** (axis ratio of clusters of 6+ cells), **fill**
(cells over bounding box), and **thin** (share of live cells with at most two
live orthogonal neighbours, as in corridors and lines).

Limits: no motion measure, so moving shapes (worms, gliders) are inferred from
low population, steady activity, no period, and the rule's documented
character. Measures cannot judge beauty; every candidate below needs a visual
check before promotion. Two trials per seed. Behaviour notes for named rules
come from the pinned [MCell rule data](method-and-sources.md#primary-references);
LifeWiki's rule list refused automated fetches (HTTP 403) on 2026-11-26.

Related scratch surveys the same week, at 256×144 and 500 steps:

- **Bloom seeds (1,452 runs):** every `blooming` preset from every Bloom seed
  preset in square and wide boxes. Rules that birth from three neighbours
  mostly stalled within a few cells from bullseyes, frames, filled shapes,
  starbursts, and crosses, and from boxes 4–7 cells across; from noise-like
  seeds in wide boxes the Life without Death family grew 83–100% of the time,
  Coagulations 96%, Coral 71% (83% from dense noise and clusters). Spiral and
  Polygonal Growth (33%) and B2/S34568/C10 (21%) lost `blooming`; so did
  B1/S1/C5, which grows from anything but churns forever. Runtime changes:
  [randomizer README](../../src/state/randomizer/README.md).
- **Corona interiors (750 runs):** the same presets inside a centred circle
  with Conway outside (the shelved Regions focus). Interiors that hold
  (mazes, the Life without Death family) kept the life outside the rim 3–7
  times as active as the far field; B1/S1/C5 (1.3×) and B2/S34568/C10 (0.4×)
  barely interacted. Outside, Conway, EightLife, HighLife, Pedestrian,
  Grounded, and Pseudo Life thinned to 2–8% live cells; DotLife held 16% and
  34 Life 42%.

## Hand-review list

Rules flagged in the hand review, with what the survey shows:

| Rule | Survey | Suggested home |
| --- | --- | --- |
| Electrified Maze B45/S12345 | No growth from the box (births need 4–5 neighbours); from full noise a maze (52% alive) that keeps flickering (activity 0.16) | Maze, noise seeds only |
| Iceballs B25678/S5678 | Fills the grid from the box by step 300 but churns (0.47), small clumps | Not Bloom; Blobs candidate after a visual check |
| Land Rush B35/S234578 | Grows from the box to the whole grid and settles (0.04) into one thin network (thin 0.80) | Maze (and Bloom-like growth) |
| Land Rush 2 B36/S234578 | Grows to the whole grid but keeps boiling (0.24) | Neither; churning texture |
| Magnezones B3/S123678 | Grows (0.89) and churns (0.17) in very long lines (elongation 9.1) | Distinctive field lines; its own look |
| Never Happy B345/S0456 | No growth from the box; from noise dense, nearly still blobs (71%) | Blobs |
| Shoots and Roots B3/S245678 | Slow growth (0.14 by step 600) that holds; dense like Coral | Bloom (slow), seeds as Coral |
| Slow Blob B367/S125678 | Slow growth (0.09) into a nearly solid blob (97% alive from noise) | Blobs, or slow Bloom |
| Snakeskin B1/S134567 | Births from one neighbour: fills fast from anything, settles (0.02) into a fine thin texture | Bloom (grows from any seed) |
| SnowLife B3/S1237 | Grows (0.90) but keeps sparkling (0.21) | Crystals candidate |
| Solid islands grow amongst static B12678/S15678 | Births from one neighbour: fills nearly solid (94%) with static flicker | Blobs; too solid for a flower |
| B2/S2345 | Fills fast and freezes (0.003) into a maze | Maze (already tagged) |
| Circuit Genesis B1234/S2345/C8 | Births from one neighbour: fills fast and freezes into one connected thin network, almost no refractory left | Maze, or a Circuit look after a visual check |
| ThrillGrill B34/S1234/C48 | Grows to the whole grid, mostly settles (0.02) with a quarter of the grid refractory: lasting structure on a refractory grill | Circuit candidate (lasting bars on a refractory board) |

## Existing focuses

- **Bloom:** Life without Death (MCell's Flakes: snowflakes from simple
  seeds), LowDeath, DryLife, and Pedestrian Life without Death, Plow World,
  and H-trees grow from the box seed and freeze; Coagulations grows and keeps
  bubbling (0.11); Coral, Shoots and Roots, and Slow Blob grow slowly (about a
  tenth of the grid by step 600). Snakeskin adds a fast grower that births from
  one neighbour. The flower picture fits the freezing growers best.
- **Maze:** Maze, Mazectric, Maze with Mice, B2/S2345, Mazectric with Mice,
  and Land Rush grow from the box into connected thin networks and settle.
  Electrified Maze makes a maze only from dense or full-grid noise.
  Circuit Genesis freezes into a single thin network.
- **Circuit:** ThrillGrill is the only untagged rule that keeps lasting
  structure on a large refractory share (0.25).
- **Traces, Waves, Domains:** no new candidates stood out from these measures;
  Glisserati (MCell: highly glider-producing) and Brain 6 are worth a visual
  check for Traces.

## New focus candidates

**Outcome (2026-11-27).** Worms was built as a focus, then dropped as too
narrow. It was rebuilt on 2026-11-28 around long worms (Star Wars, Sticks,
Incredible Machines, Caterpillars, and a B2/S3456 profile) as well as
crawlers; see the Worms entry in the
[randomizer README](../../src/state/randomizer/README.md). Blobs and
islands became Islands (SediMental and the domain rules) and fed Bloom's
flowers. Crystals, Walls and hatching, and Fire and plasma
are not pursued as focuses; their rules stay reachable through the Forms and
Random.

- **Worms:** Worms B25/S3467/C6 (MCell: crowds of worm-like creatures),
  Caterpillars B378/S124567/C4, Snake B25/S03467/C6 (snake-like tails from
  puffers), and Rake B2678/S3467/C6 (Worms family). From full noise all stay
  sparse (2–7% alive) with steady, non-periodic activity: moving creatures.
  Snake mostly dies from 34% noise but spreads from the box seed (growth 0.80
  with 0.2% alive), as trails. Needs a motion measure and a visual check;
  likely trail-led visuals like Traces.
- **Blobs and islands:** Bugs B3567/S15678 (fills 99%, still), Slow Blob,
  Shoots and Roots, Castles, Stains, Never Happy, SediMental (MCell: islands
  that merge into continents), Cheerios (dense, keeps churning), Iceballs.
  Most fill the grid solid from noise; the interesting ones keep holes or
  islands, which these measures cannot separate, so this needs a visual pass.
- **Crystals:** SnowLife, SoftFreeze B38/S13458/C6 (MCell: crystals that form
  and melt), Frozen Spirals B23/S356/C6 (spirals with icicle vertices),
  B2/S34568/C10 (snowflakes from small seeds), and Life without Death's flakes.
- **Walls and hatching:** Walled Cities (cities that stop growing once walled),
  Lines B458/S012345/C3 (self-organizing hatched lines), Assimilation.
- **Fire and plasma:** Prairie on Fire, Lava (patterns slowly fill with lava),
  Nova (plasma streams), Bloomerang (soft, rounded kaleidoscopic forms from
  rebounding waves). These may belong under Waves.

## Visual pass (2026-11-26)

Frames rendered from the same simulation at steps 100, 300, and 600 (live
cells by age, refractory, and fading recent deaths), plus 4× centre crops of
consecutive frames for the worm candidates. Verdicts:

- **Bloom, confirmed flowers:** Life without Death and Pedestrian Life without
  Death grow branched flakes that shoot long straight ladders; LowDeath,
  DryLife without Death, and Plow World grow round, fluffy blooms that hold.
  Bugs and Slow Blob grow solid round blooms whose age rings show clearly
  (Slow Blob slowly). Coagulations grows round but keeps bubbling inside;
  Coral grows slowly and compactly. **Not flowers from noise:** H-trees and
  Snakeskin fill outward as a square of fine texture (H-trees only reads as a
  fractal from a single cell); Shoots and Roots grows a little and shoots
  long lines.
- **Maze, confirmed:** Maze, Mazectric (a strikingly round maze bloom), Maze
  with Mice, Mazectric with Mice, B2/S2345 (a diamond with symmetric axes),
  and Land Rush (a round maze with churning islands that settle). Electrified
  Maze from noise mostly churns for 600 steps, with walls forming only from
  the grid edges.
- **Geometric growth (new):** Circuit Genesis grows a square of concentric
  stripes and diagonals; ThrillGrill an octagon of grill stripes split by a
  refractory crack; B2/S34568/C10 diamond wave fronts that leave fern-like
  stems; Bloomerang concentric octagonal rings that break into ripples (a
  ring flower). None is a maze; together they suit a geometric or crystal
  focus.
- **Worms, confirmed:** Worms and Rake fill the grid with small segmented
  creatures (a head and a refractory tail) that crawl and leave ladder-like
  tracks. Sticks builds still sticks with ships among them. Caterpillars from
  34% noise mostly churns in clumps; Snake dies to still dots from it (from
  the box seed it shoots tailed puffers, then dies). Brain 6 is Brian's Brain
  traces.
- **Islands, confirmed:** SediMental grows octagonal islands among streaks;
  Solid islands grow amongst static grows solid islands out of churn.
  Never Happy, Castles, Stains, and Assimilation fill nearly uniformly.
- **Lines:** Lines settles into hatched patches with bright borders, like
  stained glass. Walled Cities still churns at step 600.
- **Fire:** Prairie on Fire spreads in fiery clumps; Meteor Guns grows a slow
  fireball. Nova dies from the box seed; Lava and Ebb & Flow churn without
  structure at this scale.
- **Dropped:** Iceballs, Land Rush 2, Cheerios, Magnezones, SnowLife, and
  SoftFreeze boil without lasting shapes (Magnezones' long clusters are
  churn, not field lines); Frozen Spirals dies from the box seed.

## Next steps

1. Promote confirmed rules: update traits in `rulePresets.ts`, focus seed
   pools, and focus README entries together, as for Bloom. Done 2026-11-26
   for Bloom (Bugs and Slow Blob added; Bugs takes dense seeds like Coral)
   and Maze (Mazectric with Mice and Land Rush added, per-rule seed skips,
   and small seeds on 40% of rolls); H-trees stays in Bloom with its usual
   seeds and should also join the geometric focus with single-cell seeds.
2. New focuses: Geometric was built on 2026-11-26 (see Geometric findings
   below); Islands replaced Domains on 2026-11-27 (see Islands survey
   below); Worms was built and then dropped as too narrow (see Worms
   findings below).
3. The body-tracking motion measure from the Worms work can find movers in
   later surveys without a visual pass.

## Worms findings (2026-11-26)

A Worms focus was built from these findings and dropped the same day as too
narrow for its own focus: measuring crawling admitted only Worms and Rake.
It was rebuilt on 2026-11-28 with long worms measured by body length (Star
Wars, Sticks, Incredible Machines, Caterpillars, and a B2/S3456 profile);
the current focus and its survey are in the
[randomizer README](../../src/state/randomizer/README.md). The profile,
seeds, and visuals below describe the dropped focus.

**Motion measure.** Bodies are 8-connected live plus refractory cells of 3+
cells. Each body at step t is matched to the nearest body at t+4 within 8
cells and half to double its size; it moved when displaced 1.5+ cells.
Sampled at steps 300, 400, 500, and 596 on 384×216, 600 steps, from full-grid
noise at 15%, 34%, and 55% and from soft clusters. A rule was counted as
crawling with 15+ bodies per 10,000 cells, half of them moving, a mean body of
25+ cells, and a population at step 600 of at least 4% and 60% of its peak.

**Which rules crawl.**

| Rule | Bodies per 10k | Moving | Body size | Notes |
| --- | ---: | ---: | ---: | --- |
| Worms B25/S3467/C6 | 42–46 | 66–70% | 31–33 | steady crowd from every noise density; dies from soft clusters |
| Rake B2678/S3467/C6 | 27–28 | 59–61% | 47–52 | steady from every seed, clusters included |
| Brian's Brain B2/S/C3 | 27–29 | 74–80% | 14 | small gliders: Traces, not worms |
| Glissergy B245678/S035678/C5 | 40–42 | 55–59% | 20–22 | small gliders |
| Brain 6 B246/S6/C3 | 46–49 | 62–66% | 17–19 | small gliders |
| Caterpillars B378/S124567/C4 | 15–27 | 5–13% | 21–48 | churns and fades |
| Snake B25/S03467/C6 | 5–9 | 19–63% | 9–21 | dies from noise |
| Sticks B2/S3456/C6 | 0–29 | 0–61% | 52–13,561 | mostly still sticks |

Worm bodies are a live head and a refractory tail that crawl about a cell per
step and leave ladder-like tracks; Traces' gliders are a third of the size and
draw the picture with trails.

**The worm family is narrow.** One-count variations of Worms and Rake (24
each, three noise seeds): survival must be exactly 3, 4, 6, 7 (adding 8 is
harmless; removing any of them or adding 0, 1, 2, or 5 stops the crawl).
Births need 2 plus 5 or 6; adding 4 swells bodies into slow masses, adding 1
or 3 breaks the rule, and 2 with only 7 or 8 thins the crowd until it dies.
3 states never crawls, 4–10 do, and 14 barely. About half of one-count
variations stop the crawl.

**Profile.** Birth 2 plus 5 or 6 (30% both, 35% with 7, 30% with 8),
survival 3467 with 8 half the time, 4–8 states. Through the store, with
Prefer curated rules off, 108 of 120 rolls met the measure and the other 12
kept steady crowds moving 40–49% of the time (bulkier B26 and B268 rules at
7–8 states). Earlier drafts: a loose B2 plus 5–8, S3 4 plus some of 0, 5, 6,
7 profile crawled 3 times in 48; allowing birth 4 crawled 21 in 47.

**Seeds and visuals as built.** Full-grid fine noise (sparse, balanced,
dense). Compositions all showed Refractory (the tail): Age + Refractory 45,
All layers 30, Refractory 15, Refractory + Trails 10; trails started after
the tail 85% of the time; recipes favoured head-to-tail contrast (Polarity,
Heatmap, Ember, Flare/Echo, Divergence, Afterimage), with Scan and Contour
off.

## Geometric findings (2026-11-26)

The Geometric focus was built from these. Current behaviour lives in the
[randomizer README](../../src/state/randomizer/README.md).

**Presets from tiny symmetric seeds.** Every non-B0 Moore 8 preset grew
from a point, a plus, a 3×3 square, a hollow 3×3, and a small diamond on the
centre of an odd 385×217 grid for 600 steps. 114 of 148 grew from none.
Crisp: Fredkin and Replicator (fractal carpets that flicker), Circuit
Genesis (a pyramid of concentric squares that freezes), 9:43 at Knight
(nested squares in a slow diamond; needs a plus or larger), H-trees (a
fractal that freezes), ThrillGrill (an octagonal star of stripes; needs a
plus or larger), Gnarl (tiled fractal crosses from 3×3 shapes). Mandalas,
crisp for 100–200 steps and then churning: Bloomerang, B23/S0145678/C8,
Solid islands grow amongst static, Virus, Magnezones, SnowLife, and
B2/S2345. Through the store, the last five filled solid, stalled, or
churned into noise from the focus's seeds and were left untagged;
B2/S34568/C10 dies from tiny seeds. Wave rules sweep away and leave nothing.

**Order measure.** Deflate size of the picture over the same cells shuffled
first compressed symmetric noise to 0.5–0.6, since deflate finds mirrored
rows. Measured on one quadrant of the bounding box instead: crisp pictures
under 0.5, mandalas 0.5–0.78, symmetric noise 0.85–1. Under 0.08 is a plain
stripe fill; an alive share over 0.6 with few edges is a solid blob.

**Rule-space search.** 3,190 random Moore 8 rules (lowest birth 1, 2, or 3;
each survival count at 50%; 2, 3–8, or 9–48 states) on 257×145 for 400
steps: 10% crisp or mandala, 34% churned into symmetric noise, 26%
flickered, 28% did not grow. Splits on rule features gave three families:

| Family | Rule | Hit rate | Look |
| --- | --- | ---: | --- |
| Octagon | B34 + some of 5, 7, 8 / S1234 + some higher, not 6 and 7 together | 99% (9+ states), 79% (3–8) | octagons and stars of stripes, half a cell per step |
| Diamond | B23 + some of 4, 7, 8 / S1234 + some of 0, 6, 7, 8 | about 2 in 3 at full size | diamonds a cell per step |
| Carpet | B1 (+ 2, 7, or 8) / S123 + any | ~100% | H-tree carpets that fill the grid and freeze |

Births at 6 churned in every family. Survival at 5 turns most diamonds into
plain stripe fills at full size, and birth at 5 churns them. Two states
halved diamond and octagon hit rates.

**Seeds.** Carpets grew from every tiny shape, a point included. Diamonds
and octagons need 3+ cells (80–93% from 3–7 cells on odd grids, 0% from a
point); on even grids a 2×2 block or a 4×4 diamond never grew octagons,
4×4 squares 78%, and in the store 4-cell shapes stalled octagons,
Bloomerang, and ThrillGrill, so even sides take 6 or 8. Matching each seed
side's parity to its grid side keeps the seed exactly on the centre; every
seed in 480 store rolls on odd, even, and mixed grids was mirror-symmetric.

**Large seeds (2026-11-26).** The 9 tagged presets and 54 generated
`geometric` rules (octagon, diamond, carpet) grew from 25 centred seeds 1
cell thick on 385×217 and 384×216 for 400 steps (3,300 runs, every seed
mirror-symmetric). Good means crisp or mandala at step 400, parity presets
and 9:43 at Knight left out:

| Seed | Good | Look |
| --- | ---: | --- |
| One outline at 30% of the grid | 92–94% | crisp octagons and stars spreading out |
| One outline at 55% / 80% | 89–92% / 85–87% | more mandalas at 80% |
| Square outline, 60% of the shorter side | 92–96% | |
| Mesh in a centred 60% box, spacing 24 | 94% | crisp lattice flowers inside the frame |
| Nested rectangles, gaps 6, 14, 30 | 87–90% | crisp, some turn into mazes late |
| Nested diamonds | 80% | fine noise and maze textures by eye |
| Nested ellipses | 60–69% | noise (Bloomerang keeps symmetric blobs) |
| Full-grid mesh, spacing 32 / 64 | 82–83% | uniform wallpaper tilings, no centre |
| Full-grid mesh, spacing 16 | 58% | plain stripe fills or barely changes |

Fredkin and Replicator copy a large frame into rows of smaller copies at
first, but in the app their copies break up, so they keep tiny seeds.
Gnarl leaves sparse dots, 9:43 at Knight dies on every large seed, and
B23/S0145678/C8 is crisp to about step 150, then churns. Rules that birth
from one neighbour (carpets, H-trees) grow only outward from a rectangle
outline's corners and leave it empty inside; diamond outlines work for
them. Geometric now rolls half tiny and half large seeds (rectangle and
diamond outlines, nested rectangles, centred meshes). Ellipse outlines
read as rings rather than a centred picture, and with full-grid meshes
are candidates for Structured, whose survey should sweep thickness, gap,
and repeats rather than assume thin or thick bands.

**Circuit Genesis seeds (2026-11-26).** Circuit Genesis (B1234/S2345/C8)
grew from 39 centred seeds on 385×217 and 384×216 for 400 steps, every
seed mirror-symmetric. Crisp: every tiny shape (filled or outlined
rectangles and diamonds, 3–7 cells), rectangle outlines at 30–80% of the
grid, nested rectangles with gaps 6–30, a centre cross, full-grid meshes
32–64 apart (16 apart only on the even grid), meshes and bars in a centred
box. Bars across the grid (8–64 apart) and single lines fill the grid with
regular stripes, which the order measure calls plain, but they read well
in the app. Large diamond outlines grew busy mandalas, and app testing
agreed. It is the one `symmetric-growth` preset that births from both 1
and 3, so it fills rectangle outlines inside. Geometric now boosts it to
about a third of curated rolls and gives it its own mix of vertical and
horizontal seeds.

## Structured seed survey (2026-11-26)

The 9 `symmetric-growth` presets, 30 generated `geometric` rules, and 20
other Moore 8 presets grew from 80 seeds on 385×217 for 400 steps (4,720
runs): Structured's 18 current presets on the full grid, and nested
rectangles, diamonds, and ellipses (1, 2, or 4 cells thick, gaps 4, 10, or
24), outlines in a centred box (1, 3, or 6 thick), horizontal and vertical
bars (1, 3, or 6 thick, 6, 16, or 40 apart), meshes (1 or 3 thick, 8, 24, or
48 apart), and checkerboards (4 and 12). Good means crisp or mandala at step
400; Fredkin, Replicator, Gnarl, and 9:43 at Knight are counted apart.

| Seed | Geometric rules | Other presets |
| --- | ---: | ---: |
| Outlines, any shape and thickness | 90–94% | 23–38% |
| Nested rectangles, gap 10 or 24 / gap 4 | 91% / 72% | 17% |
| Starburst, broad spokes (current) | 89% | |
| Nested diamonds | 83% (mostly mandalas) | 36% |
| Tiles and checkerboards | 61–80% | 25% |
| Meshes 24–48 apart / 8 apart | 57–71% / 29–31% | 16% |
| Bars | 40–60% (plus 15–30% regular stripes) | 16% |
| Nested ellipses | 55% (the rest noise) | 22% |
| All current presets | 63% | 19% |

Thickness barely mattered; thicker was slightly better for nested
rectangles, bars, and meshes. Rules without birth at 3 (carpets, H-trees)
barely grew from lines, meshes, tiles, checkerboards, crosses, or a frame on
the grid edge (45–100% barely changed), but grew from outlines, nested
shapes, and spokes. Other presets did as well on the new seeds as on the
current ones (22% and 19%). B23/S0145678/C8 filled solid or churned, and the
parity presets flickered. Structured now takes Geometric's rule roll on 40%
of rule rolls (without those presets) and a varied seed on half its seed
rolls; through the store, good rolls rose from 44 to 109 of 240 and rolls
that never grew fell from 65 to 33.

## Islands survey (2026-11-27)

Domains rolled only Soft Clusters or Large Islands (46% and 52% land, a
narrow scale range), so its boards looked alike. Twenty-two rules grew from
65 full-grid seeds on 257×145 for 4,000 steps (1,430 runs): Anneal, Day &
Night, Holstein, 9 generated `domain` rules (3 each in Von Neumann 4, Von
Neumann 12, and Moore 24), and 10 blob or island candidates; seeds were noise
at 15–65% land and scales 1–48, and bars, checkerboards, rings, nested
rectangles, and spokes with bands as wide as their gaps. Snapshots measured
land share, 4-connected components of land and sea, feature width, and
activity, classed as islands (the minority in 3+ blobs inside one sea),
landmass, territories (both phases percolate), patches, grain, churn, or one
side gone.

**Domain rules.** Every domain board runs one life cycle: mottled noise,
continents with bays and lakes, then one or two large islands that round off
and shrink as the dead grid edge eats land; by step 4,000 one side was gone
on 48–89% of seeds per rule. The seed matters mostly in the first few hundred
steps. Land share decides survival: at step 1,000 one side was gone on 71% of
seeds with 42% land, 36% at 46%, 10% at 50%, 3% at 54%, and none at 58–65%.
Coarse noise (24–48) starts as continents and held both sides longer than
fine noise (a third lost by step 1,000 at scales 1–3). Rings and nested
rectangles grew symmetric island chains and diamond contours and never lost
a side by step 1,000; Anneal froze on a checkerboard, which Day & Night broke
into islands; bars and spokes mostly died. Generated domain rules in each
neighbourhood behaved like the presets with their own coastline texture.

**Island candidates.** SediMental grew octagonal islands that merge and hold
still (islands on about half its seeds). Majority froze at once into dots or
camouflage. Solid islands grow amongst static and Slow Blob filled the grid
with land pocked by pinhole lakes; Amoeba, Cheerios, Lava, Coagulations,
Iceballs, and Bugs churned or turned to grain.

**Islands focus.** Domains became Islands: domain rules on noise with
50–65% land at scales rolled evenly on a log scale up to a third of the
shorter side (rings, nested rectangles, or a Day & Night checkerboard on 15%
of rolls), and SediMental on a quarter of rule rolls with noise at 28–45%
land and scales 1–6 (through the store it died on 14 of 19 fine-noise rolls
under 25%). Through the store (385×217, Prefer curated rules off), 109 of 120
rolls with the neighbourhood kept on Moore 8 and 104 of 120 with it free
showed islands, landmasses, or territories at step 1,000, and none lost a
side by then.

**Retune: blobs (2026-11-27).** In the app, fine noise at lower-mid density
merged into one big blob, and Anneal stayed unchanged on nested rectangles.
The "territories" class above counted one blob in a sea as territory, so a
second pass at 385×217 (Anneal, Day & Night, Holstein, and one generated
`domain` rule per other neighbourhood; noise at 50–70% land and scales
1–48; 500 and 1,000 steps) counted only land and sea pieces over 0.5% of the
grid. Fine noise (scales 1–3) at 50–58% land merged into one blob within 500
steps on most rules; 58–70% land at scales of 6 and up kept many islands and
lakes. Day & Night kept many pieces on 16 of 16 such seeds at step 1,000 and
Anneal 11 of 16; Holstein (4 of 16) and the generated rules (1–3 of 16)
merged into blobs on most. Anneal froze at step 1 or 2 on nested rectangles,
checkerboards, and bars, and kept moving only on rings. Islands now takes
58–70% land at scales from 6 cells, gives Anneal rings only, boosts Holstein
down to a quarter (with Procedural cut to 10%, since in Moore 8 it only
finds the three presets), and weights a free neighbourhood toward Moore 8
and Von Neumann 12. Through the store (Moore 8 kept), 75 of 91 domain-rule
rolls kept many pieces or two at step 1,000.

**Retune: SediMental (2026-11-27).** In the app, SediMental's islands
collected sediment into one mass on some rolls (40% land at scale 3) and
took much longer at scale 20. A sweep at 385×217 (28–48% land, scales 1–40,
3,000 steps) agreed: at scales 3–6 land merged into one mass over 70–90% of
the grid within 250 steps; at scale 1 it died under 36% land or merged
above; at scales 14–40 and 28–40% land it stayed at 20–50% of the grid in
many islands, no piece over a third of the land, through step 3,000; at 44%
and up even coarse noise merged in time. Through the store at scales 14–40,
rolls merged by step 1,000 on 0 of 18 at 28–31% land, 6 of 33 at 32–37%, and
4 of 11 at 38–40%, so SediMental now takes 28–36% land at scales 14–40: 2 of
38 store rolls merged by step 1,000, none by 500, and none died.

**Visuals: land age (2026-11-27).** Islands' visuals were Domains'. The idea
of reading land age as height (old interiors, young coast) failed a check at
385×217: nearly all land stands from the seed, so at step 1,000 only 2–18%
of land cells (Anneal, Day & Night, Holstein, SediMental on Islands seeds)
were under 174 steps old, the default Terrace age length at that grid, and
4–26% under 522. Unlooped age settles into one colour across a landmass and
only shores that moved show young bands. Islands now rolls Terrace (crisp
coastal bands) and Contour (lines where shores advanced) beside its looping
styles, and boosts a Coastal Map preset: new land is beach maturing to
forest within about 300 reference steps, and sea that was land steps from
shallows to deep water. It came up about once in 20 Islands rolls in the
app and sold the coastal feel best, so Tropical, Arid, and Arctic biomes
joined it, Islands' preset chance rose to 40%, and the four take about 80%
of its preset picks: a map on about one Islands roll in three. Presets keep
the natural land and sea colours that hue-rule palette generation would not.

**Retune: archipelagos (2026-11-27).** Domain rules took only 58–70%
density (72% land on average in the store), so three Islands rolls in four
were continents with lakes; only SediMental gave sparse islands. A sweep at
385×217 (Anneal, Day & Night, Holstein; 38–50% density; scales 12–72; 3,000
steps) found an archipelago band: at 42–48% density (33–49% land) and scales
16–48, Anneal and Day & Night kept three or more islands in one sea through
step 2,000 and often 3,000, shrinking slowly; under 42% the land was gone by
2,000–3,000, scale 12 or 50% merged into one or two bodies, scale 72 left one
or two islands, and Holstein lost its land sooner. Half of domain-rule noise
rolls now take that band. Through the store (385×217, 150 rolls), 33 of 51
archipelago rolls held three or more islands at step 1,000 and 17 more one or
two, and 57 of all 150 rolls held three or more islands in one sea.

## Form blend survey (2026-11-27)

Structured's Geometric blend raised its good rolls, so the other two Forms
were surveyed for blends of their own at 385×217.

**Kaleidoscope.** The 9 `symmetric-growth` presets, 30 generated `geometric`
rules, and 20 other Moore 8 presets grew from Kaleidoscope's 8 seed presets
on the full grid for 400 steps; every board stayed symmetric. Good means
crisp or mandala, measured as in the Structured survey.

| Seed | Geometric rules | Other presets |
| --- | ---: | ---: |
| Ellipse frame, nested rectangles | 91% | 10–30% |
| Diamond frame | 86% | 20% |
| Filled diamond | 80% (mostly crisp) | 10% |
| Nested diamonds | 77% (mostly mandalas) | 30% |
| Bullseye | 57% | 15% |
| Rectangle frame | 51% | 10% |
| Filled ellipse | 0% | 0% |

The rectangle frame lies along the grid edge, so rules without birth at 3
(carpets, H-trees) left it nearly unchanged (31% of its runs). The filled
ellipse covers nearly the whole grid, so no rule can grow it by this
measure; it stays in the pool. Kaleidoscope now takes Geometric's rule roll
on 40% of rule rolls, without the tiny-seed presets, and rules without
birth at 3 skip the rectangle frame. Through the store (150 rolls, Prefer
curated rules on), Geometric presets grew a crisp picture or a mandala on
45 of 67 rolls and other presets on 14 of 83; all 150 stayed symmetric.

**Box seeds.** Kaleidoscope always seeded the full grid. The same rules grew
from the same 8 presets in a centred box at 40% and 60% of the grid, each
side keeping the grid's odd/even parity so the seed mirrors about the
centre. Without the tiny-seed presets, Geometric rules grew a crisp picture
or a mandala on 91–94% of runs for every preset at both scales, against
53–94% on the full grid; the filled ellipse rose from 0% to 94% and the
rectangle frame from 53% to 91–94%, since rules without birth at 3 grow
from it once it is off the grid edge. Other presets did a little better
(20–40%, against 10–30%). Every board stayed symmetric. Half of
Kaleidoscope's seed rolls now take a centred box at 35–65% scale, and the
rectangle-frame skip applies only on the full grid. Through the store (150
rolls, Prefer curated rules on), Geometric presets grew a picture on 23 of
26 boxed rolls and 25 of 36 full-grid rolls, other presets on 7 of 88; all
150 stayed symmetric.

**Organic.** Anneal, Day & Night, Holstein, one generated domain rule each in
Von Neumann 4, Von Neumann 12, and Moore 24, and 20 other Moore 8 presets
grew from Organic's three seeds (Soft Clusters, Large Islands, Cloud Gaps)
on the full grid and in a centred box of 70% of the grid. At step 500 the
domain rules kept several land pieces, or two large ones, on nearly every
seed; the other presets mostly lost one side, churned, or turned to grain,
and only about 1 run in 20 kept organic shapes. Cloud Gaps (36% land) lost
all its land to domain rules by step 1,000 in every box run and half the
full-grid runs. Organic now takes Islands' rule roll (domain rules only) on
40% of rule rolls, and domain rules skip Cloud Gaps. Through the store (120
rolls, Prefer curated rules on), domain rules kept land and sea shapes
(both sides between 8% and 92%, two or more large pieces, quiet) at step
1,000 on 29 of 41 rolls and other rules on 8 of 79.

## Region pairing survey (2026-11-28)

Candidate Regions pairings at 300×200, Moore 8, both regions sharing one
neighbour count, with the region layouts' signed distances ported from the
selector shader and the randomizer's own layout ranges.

| Pairing | Layout | Inside / outside | Boards that worked |
| --- | --- | --- | ---: |
| Tree Rings | rings, spacing 0.12–0.25, thickness 0.4–0.6 | Maze and Bloom / life-like | 209 of 256 |
| Wedges | centred spokes, 4–12, thickness 0.5 | Geometric / Bloom | 199 of 240 |
| Veins | cracks or marble | boiling or Circuit / Anneal | 56 of 64 |
| Shoreline | wave or line | domain / Waves | 37 of 120 |

**Tree Rings.** Rings filled and held still under nearly every Maze and Bloom
rule from 35% noise across the grid; life between them stayed near 20% dense
and was about twice as busy at the ring edges as midway between, more so with
wider spacing. Coagulations churned inside its rings and Coral never filled
them.

**Wedges.** From a small centred diamond or mirrored noise patch, every board
stayed symmetric, Geometric wedges filled almost completely, and Bloom wedges
mostly did; Coral's stayed a third full.

**Veins.** With Anneal rock, boiling veins worked on 41 of 48 boards and
Circuit veins on 15 of 16: the veins stayed half full and boiling while the
rock settled into land and sea. Holstein and Day & Night rock churned along
every vein (3–6 times the far rock's activity). Circuit veins drained much of
the land around them. Fine, thin cracks boiled less often.

**Shoreline.** From 30% noise the land was gone in every run; from 50% Anneal
and Day & Night land ended about a quarter full by step 1,000 and Holstein's
was nearly gone. Waves ran as hard far out at sea as at the coast, so the
boundary added nothing, and Shoreline is not a pairing.

**Outcome.** Tree Rings, Wedges, and Veins were built as pairings, then
dropped after a look in the app: Tree Rings lacked Corona's feel despite the
similar look, Wedges told no story, and Veins is being reworked as a river
or lava flow that grows through cracks from a source.

## River survey (2026-11-28)

A rule inside a cracks layout at 300×200 (scales 0.2, 0.3, and 0.4, crack
thickness 0.10–0.14), seeded from one spring (a 7×7 box of 50% noise on the
crack cell nearest the centre), for 1,000 steps; fill is the share of the
spring's connected crack network that has been alive.

**Rivers.** With nothing alive outside, most Bloom and Maze presets stalled
within a few cells: crack walls give them no neighbours, and the fine cracks
(scale 0.2) stalled nearly every rule. Across all 149 Moore 8 presets in the
medium and large cracks, 33 reached 80% or more. Land Rush (90% by steps
445–500, then still, 60% dense), ThrillGrill (355–405, nearly still),
Magnezones (620–735, a slight shimmer), and Circuit Genesis (about 150,
still) fill slowly and hold, like a river. Cheerios (430–470), SnowLife
(about 710), and Land Rush 2 (about 545) fill as slowly but keep churning,
like lava.

**Outside.** The outside rule barely changed how the river filled. Majority
Vote and Rings n Slugs never birthed beside the river (bare ground), and
Anneal left only a thin crust. Conway, HighLife, and DryLife gathered on the
banks (20–26% dense, 14–28% of cells changing) and thinned away from them
(7–10% dense), stirring the river a little. Coral, Slow Blob, and Shoots and
Roots overgrew the land (70–97%, near the river and far from it).

Rivers is now a Regions pairing: these rivers and lavas in medium and large
cracks, with bare ground, riverbank life, or overgrowth outside. Through the
store (300×200, 150 rolls) every spring landed in a crack, and 20 boards
grown 800 steps reached 86–100% of all crack cells.

## Coast survey (2026-11-28)

Solid land (Majority Vote, Coral, Slow Blob, Bugs) inside clustered-noise
islands, an archipelago, a wave coastline, and an uneven coastline, against
ten excitable sea rules, at 300×200 for 600 steps, from 35%, 55%, and 75%
noise across the grid and from noise in the land alone (640 runs). Shoreline
had failed because domain land keeps moving; solid land gives the sea a
fixed shore whose cells always count as live neighbours.

**Land.** Bugs and Slow Blob held the land 92–95% solid and nearly still;
Majority Vote and Coral left it patchier. Dense noise everywhere seeds the
land as well as noise in the land alone.

**Sea.** The Waves rules (Rainzha, Spirals, Flaming Starbows, BelZhab,
Fireworks, Xtasy) churned the whole sea, 60–90% of cells changing near the
shore and far out alike: a stylized ocean that ignores the coast. Star Wars,
Brian's Brain, Brain 6, and Bombers kept the sea dark and were three to four
times busier at the shore than far out, steady from step 300 to 600; with
only the land seeded and the sea empty, the sea filled with the same
activity, so the shore drives it. In renders Star Wars and Bombers read as
surf; Brian's Brain and Brain 6 as scattered sparks.

**Layouts.** Clustered noise already draws natural islands and archipelagos.
Two extra sine harmonics on the wave coastline gave saw teeth, and gentler
ones headlands that still looked angular, so the coastline stays the
current wave layout.

Coast is now a Regions pairing: Bugs or Slow Blob land against the six
ocean rules, on islands or a coastline. Through the store (150 rolls, 12
boards grown 400 steps) the land held 83–96% solid and ocean seas changed
56–65% of their cells. Star Wars and Bombers surf was tried in the app and
dropped: its long trace lines did not read as sea.

Mirror survey (offline, 320×180, Moore 8, wrap off): each binary preset in
Region A against its opposite in Region B, across a line and a wave, from
35% noise. A shared seed, one inverted in Region B, and an empty Region B
all converge by step 50; the empty Region B leaves stripes from the grid
edges for a few hundred steps. Life against AntiLife holds 2–3% of cells
changing inside each region and 16–21% within 6 cells of the seam at step
1,000. The Life family (Conway, HighLife, Pedestrian, HoneyLife, EightLife,
DryLife, IronLife, LowDeath, DrighLife) and Pseudo Life keep a busy seam
(18–33%) over quiet insides; Star Trek and the Flocks settle into a thin
seam; Morley and Blinkers into only an outline; busy rules (Dance, Amoeba,
Replicator) hide the seam; Maze, Bugs, and the without-Death rules fill or
freeze; and Day & Night, Anneal, Fredkin, Holstein, Geology, and Majority
Vote are their own opposites. Region B's grid edges act as a seam too
(Life 7–8% against 2% inside, Pseudo Life 41%); counting outside cells as
alive for Region B removed it in simulation, but the rim was kept. Mirror
is now a Regions pairing with the Life family, Pseudo Life, Star Trek, and
the Flocks in Region A.

Mandala survey (offline, Moore 8, wrap off): every ordered pair of the
symmetric-growth presets (Circuit Genesis, ThrillGrill, H-trees, Fredkin,
Replicator, Gnarl, 9:43 at Knight, Bloomerang, B23/S0145678/C8) from a
centred 3×3 seed, Region A at the centre, across rings measured in whole
cells from the centre cell: circles, squares, diamonds, and horizontal and
vertical stripes, half-and-half with a 24-cell period on 241×141. Every run
stayed exactly symmetric. Every preset alone reaches the grid edge within
250 steps but 9:43 at Knight, which also never crossed into another rule.
At step 150, 179 of 288 runs reached the edge with both sides patterned; by
step 600, 16 ordered pairs kept a visible density change between rings
(over 0.12) on all five shapes: Circuit Genesis with Gnarl, Bloomerang, or
B23/S0145678/C8 (and each of those with Circuit Genesis back), Bloomerang
with Fredkin, Replicator, H-trees, or B23/S0145678/C8, and Gnarl with
H-trees, Fredkin, or Replicator (both ways). Every ThrillGrill pair lost its
rings on some shape, and parity pairs (Fredkin, Replicator, H-trees with each
other) merge into one texture. In one palette the rings still read from
texture alone. Mandala is now a Regions pairing on those pairs.

Mandala carrier survey: any rule keeps the picture symmetric, so Region B
needs only to carry the front across its ring. 22 carriers (Waves:
Fireworks, Flaming Starbows, Rainzha, Spirals, Xtasy, BelZhab; Bloom: Bugs,
Coagulations, Coral, the without-Death rules, Plow World, Slow Blob; Maze:
Land Rush, Maze, Maze with Mice, Mazectric, Mazectric with Mice; Circuit:
BelZhab Sediment, Magnezones) ran around each of the 8 centre rules on all
five shapes (300 steps; a shape passes when the picture reaches the grid
edge with both kinds of ring patterned), and BelZhab, Fireworks, and
Magnezones, which grow from the seed alone, also at the centre. Waves
carried on every shape but some diamonds; Bloom and Maze carriers stalled
at diamond rings, whose 45° staircase edge their B3 births cannot cross,
but carried circles, squares, and stripes. 215 of 256 pairs passed on three
shapes or more. Crisp centres stayed clean with any carrier; parity centres
(Fredkin, Replicator, Gnarl) turned grainy with carriers. Mandala listed
151 pairs with their shapes (mandalaRulePairs.ts) and leans its look toward
Age with Trails or Refractory.

Mandala activity (offline, every listed pair on squares, steps 300–400):
births per region cell per step, and the share of births re-born within 4
steps. Replicator and Fredkin re-birth 25% of their cells every step and
Gnarl 17%, two-thirds and half of it fast flicker; the rest stayed at 12%
or less, Waves with no flicker (their cells wait out the refractory cycle)
and the boiling binary carriers (Magnezones, Coagulations) at about 8% with
a third flicker. Live, the parity rules read as noise, so Mandala dropped
them, leaving 112 pairs.

## Appendix: per-preset measures

Box seed: growth at steps 100/300/600, then alive, activity, and period per
trial. Full seed: alive, refractory, activity, period per trial, cluster
count, mean cluster size, elongation, fill, and thin. Averages of two trials.

| Preset | Rule | Traits | Growth 100/300/600 | Box alive | Box activity | Box period | Full alive | Full refractory | Full activity | Full period | Clusters | Mean size | Elongation | Fill | Thin |
| --- | --- | --- | --- | ---: | ---: | --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Conway's Life | B3/S23/C2 | balanced, life-like | 0.02 / 0.03 / 0.05 | 0.001 | 0.001 | -, - | 0.043 | 0.00 | 0.028 | -, - | 694 | 5 | 1.6 | 0.46 | 0.95 |
| Bacteria | B34/S456/C2 | dense, organic | 0.02 / 0.05 / 0.13 | 0.076 | 0.010 | -, - | 0.677 | 0.00 | 0.034 | -, - | 23 | 2495 | 1.8 | 0.68 | 0.51 |
| Flock | B3/S12/C2 | oscillatory, settling | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.037 | 0.00 | 0.001 | 4, 2 | 1321 | 2 | 1.6 | 0.49 | 1.00 |
| Live Free or Die | B2/S0/C2 | explosive, phoenix | 0.31 / 1.00 / 1.00 | 0.218 | 0.396 | -, - | 0.217 | 0.00 | 0.396 | -, - | 4213 | 4 | 2.2 | 0.34 | 0.91 |
| Pedestrian Life | B38/S23/C2 | balanced, life-like | 0.02 / 0.03 / 0.05 | 0.001 | 0.000 | -, - | 0.041 | 0.00 | 0.022 | -, - | 596 | 6 | 1.7 | 0.43 | 0.94 |
| H-trees | B1/S012345678/C2 | blooming, geometric, immortal | 0.59 / 1.00 / 1.00 | 0.502 | 0.000 | 1, 1 | 0.442 | 0.00 | 0.000 | 1, 1 | 900 | 41 | 1.8 | 0.35 | 0.86 |
| Gems | B3457/S4568/C2 |  | 0.01 / 0.02 / 0.02 | 0.009 | 0.005 | -, - | 0.696 | 0.00 | 0.385 | -, - | 11 | 5509 | 1.8 | 0.70 | 0.34 |
| Virus | B36/S235/C2 |  | 0.05 / 0.22 / 0.64 | 0.269 | 0.181 | -, - | 0.430 | 0.00 | 0.348 | -, - | 722 | 49 | 1.8 | 0.38 | 0.77 |
| Feux | B1358/S0247/C2 |  | 0.58 / 1.00 / 1.00 | 0.458 | 0.520 | -, - | 0.461 | 0.00 | 0.520 | -, - | 600 | 64 | 1.8 | 0.43 | 0.73 |
| Land Rush 2 | B36/S234578/C2 |  | 0.09 / 0.53 / 1.00 | 0.617 | 0.238 | -, - | 0.616 | 0.00 | 0.250 | -, - | 29 | 1807 | 1.8 | 0.62 | 0.52 |
| DryLife without Death | B37/S012345678/C2 | blooming, immortal | 0.07 / 0.34 / 0.82 | 0.771 | 0.002 | -, - | 0.802 | 0.00 | 0.000 | 1, 1 | 2 | 49885 | 1.8 | 0.80 | 0.17 |
| LowFlockDeath | B368/S128/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.035 | 0.00 | 0.001 | 4, 4 | 1175 | 2 | 1.6 | 0.49 | 1.00 |
| B3578/S23/C2 | B3578/S23/C2 |  | 0.02 / 0.03 / 0.04 | 0.003 | 0.003 | -, - | 0.119 | 0.00 | 0.123 | -, - | 1024 | 10 | 2.0 | 0.37 | 0.81 |
| Cooties | B2/S23/C8 |  | 0.29 / 1.00 / 1.00 | 0.138 | 0.456 | -, - | 0.134 | 0.34 | 0.459 | -, - | 2523 | 4 | 2.3 | 0.40 | 0.92 |
| Burst II | B3468/S235678/C9 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.024 | 0.00 | 0.000 | 1, 9 | 484 | 4 | 1.4 | 0.49 | 0.99 |
| Flaming Starbows | B23/S347/C8 | waves | 0.36 / 1.00 / 1.00 | 0.169 | 0.579 | -, - | 0.175 | 0.44 | 0.590 | -, - | 678 | 21 | 3.1 | 0.13 | 0.72 |
| Living on the Edge | B3/S345/C6 |  | 0.02 / 0.02 / 0.02 | 0.001 | 0.000 | 8, 8 | 0.106 | 0.06 | 0.091 | -, - | 418 | 21 | 1.9 | 0.35 | 0.77 |
| Snake | B25/S03467/C6 | traces | 0.22 / 0.71 / 0.80 | 0.002 | 0.010 | -, 12 | 0.015 | 0.00 | 0.003 | -, - | 1231 | 1 | 0.0 | 0.00 | 1.00 |
| Wanderers | B34678/S345/C5 |  | 0.02 / 0.08 / 0.20 | 0.006 | 0.009 | -, - | 0.093 | 0.07 | 0.118 | -, - | 396 | 19 | 2.0 | 0.35 | 0.69 |
| B23/S145678/C6 | B23/S145678/C6 | circuit | 0.36 / 1.00 / 1.00 | 0.355 | 0.536 | -, - | 0.458 | 0.28 | 0.454 | -, - | 1062 | 36 | 1.9 | 0.31 | 0.38 |
| 2x2 | B36/S125/C2 | balanced, block-invariant, geometric | 0.01 / 0.02 / 0.02 | 0.001 | 0.001 | -, - | 0.121 | 0.00 | 0.120 | -, - | 1568 | 6 | 2.0 | 0.35 | 0.87 |
| Coagulations | B378/S235678/C2 | blooming, dense, expanding, organic, saturating | 0.04 / 0.20 / 0.60 | 0.320 | 0.107 | -, - | 0.684 | 0.00 | 0.155 | -, - | 213 | 269 | 1.8 | 0.68 | 0.28 |
| Fredkin | B1357/S02468/C2 | parity, replicative | 0.58 / 1.00 / 1.00 | 0.481 | 0.347 | -, - | 0.500 | 0.00 | 0.500 | -, - | 326 | 127 | 1.8 | 0.49 | 0.69 |
| Long Life | B345/S5/C2 | geometric, oscillatory, settling | 0.01 / 0.01 / 0.01 | 0.001 | 0.002 | -, - | 0.320 | 0.00 | 0.642 | -, - | 3813 | 7 | 3.7 | 0.50 | 0.98 |
| Pseudo Life | B357/S238/C2 | balanced, life-like | 0.02 / 0.03 / 0.04 | 0.002 | 0.001 | 2, - | 0.050 | 0.00 | 0.058 | -, - | 570 | 7 | 2.0 | 0.39 | 0.84 |
| Fuzz | B1/S014567/C2 |  | 0.59 / 1.00 / 1.00 | 0.299 | 0.156 | -, - | 0.300 | 0.00 | 0.145 | -, - | 11623 | 2 | 2.0 | 0.41 | 0.93 |
| Gems Minor | B34578/S456/C2 |  | 0.01 / 0.01 / 0.02 | 0.008 | 0.006 | -, - | 0.643 | 0.00 | 0.470 | -, - | 32 | 1670 | 1.8 | 0.64 | 0.33 |
| sqrt Replicator | B36/S245/C2 |  | 0.01 / 0.01 / 0.02 | 0.000 | 0.000 | 1, - | 0.005 | 0.00 | 0.004 | -, 4 | 85 | 5 | 1.5 | 0.65 | 0.90 |
| Forrest of Ls | B168/S236/C2 |  | 0.59 / 1.00 / 1.00 | 0.327 | 0.205 | -, - | 0.327 | 0.00 | 0.202 | -, - | 3429 | 8 | 2.0 | 0.27 | 0.95 |
| HighFlock | B36/S12/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 4 | 0.035 | 0.00 | 0.001 | 8, 8 | 1206 | 2 | 1.6 | 0.50 | 1.00 |
| Plow World | B378/S012345678/C2 | blooming, immortal | 0.07 / 0.35 / 0.85 | 0.825 | 0.002 | -, - | 0.811 | 0.00 | 0.000 | 1, 1 | 3 | 22422 | 1.8 | 0.81 | 0.17 |
| Solid islands grow amongst static | B12678/S15678/C2 |  | 0.59 / 1.00 / 1.00 | 0.937 | 0.081 | -, - | 0.970 | 0.00 | 0.029 | -, - | 38 | 2140 | 1.8 | 0.97 | 0.01 |
| Wickstretcher and the Parasites (strobing) | B01356/S012345/C2 |  | 1.00 / 1.00 / 1.00 | 0.094 | 0.932 | -, - | 0.573 | 0.00 | 0.538 | -, - | 159 | 304 | 1.8 | 0.56 | 0.37 |
| 9:43 at Knight | B34578/S237/C4 |  | 0.02 / 0.02 / 0.02 | 0.000 | 0.000 | 1, 1 | 0.018 | 0.00 | 0.001 | -, - | 351 | 4 | 1.7 | 0.62 | 1.00 |
| Caterpillars | B378/S124567/C4 |  | 0.01 / 0.01 / 0.01 | 0.001 | 0.000 | 4, 8 | 0.070 | 0.02 | 0.047 | -, - | 1104 | 5 | 2.1 | 0.38 | 0.78 |
| Frogs | B34/S12/C3 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.021 | 0.00 | 0.002 | 6, 6 | 798 | 2 | 0.6 | 0.25 | 1.00 |
| Meteor Guns | B3/S01245678/C8 |  | 0.02 / 0.04 / 0.08 | 0.018 | 0.019 | -, - | 0.326 | 0.29 | 0.387 | -, - | 3814 | 7 | 2.0 | 0.34 | 0.72 |
| SoftFreeze | B38/S13458/C6 |  | 0.02 / 0.06 / 0.13 | 0.025 | 0.018 | -, - | 0.253 | 0.13 | 0.202 | -, - | 612 | 34 | 1.9 | 0.26 | 0.77 |
| Worms | B25/S3467/C6 |  | 0.19 / 0.75 / 0.88 | 0.012 | 0.028 | -, - | 0.052 | 0.09 | 0.142 | -, - | 789 | 5 | 1.9 | 0.60 | 0.75 |
| B23/S145678/C7 | B23/S145678/C7 | circuit | 0.37 / 1.00 / 1.00 | 0.266 | 0.615 | -, - | 0.335 | 0.38 | 0.551 | -, - | 1329 | 21 | 2.1 | 0.33 | 0.47 |
| 34 Life | B34/S34/C2 | expanding, explosive, life-like, oscillator-rich, spaceship-rich | 0.03 / 0.14 / 0.45 | 0.184 | 0.158 | -, - | 0.424 | 0.00 | 0.457 | -, - | 558 | 63 | 1.8 | 0.38 | 0.65 |
| Coral | B3/S45678/C2 | blooming, dense, expanding, saturating | 0.01 / 0.04 / 0.11 | 0.079 | 0.002 | -, - | 0.806 | 0.00 | 0.014 | -, - | 3 | 27857 | 1.8 | 0.81 | 0.12 |
| Gnarl | B1/S1/C2 | branching, explosive, geometric | 0.59 / 1.00 / 1.00 | 0.229 | 0.382 | -, - | 0.228 | 0.00 | 0.382 | -, - | 3284 | 6 | 2.2 | 0.34 | 0.89 |
| Majority / Vote | B5678/S45678/C2 | dense, smoothing | 0.01 / 0.01 / 0.01 | 0.003 | 0.000 | 1, 1 | 0.015 | 0.00 | 0.000 | 1, 1 | 67 | 18 | 1.4 | 0.71 | 0.51 |
| Replicator | B1357/S1357/C2 | geometric, parity, replicative | 0.58 / 1.00 / 1.00 | 0.495 | 0.350 | -, - | 0.500 | 0.00 | 0.500 | -, - | 299 | 139 | 1.8 | 0.49 | 0.69 |
| Snakeskin | B1/S134567/C2 |  | 0.59 / 1.00 / 1.00 | 0.446 | 0.023 | -, - | 0.457 | 0.00 | 0.022 | -, - | 1507 | 25 | 1.7 | 0.29 | 0.81 |
| Land Rush | B35/S234578/C2 |  | 0.11 / 0.61 / 1.00 | 0.562 | 0.036 | -, - | 0.560 | 0.00 | 0.015 | -, - | 2 | 34794 | 1.8 | 0.56 | 0.80 |
| Castles | B3678/S135678/C2 |  | 0.01 / 0.02 / 0.04 | 0.027 | 0.001 | -, - | 0.971 | 0.00 | 0.001 | -, - | 3 | 30210 | 1.8 | 0.97 | 0.01 |
| Magnezones | B3/S123678/C2 |  | 0.07 / 0.36 / 0.89 | 0.364 | 0.167 | -, - | 0.465 | 0.00 | 0.106 | -, - | 957 | 40 | 9.1 | 0.35 | 0.95 |
| IronFlock | B36/S128/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.035 | 0.00 | 0.001 | 8, 4 | 1193 | 2 | 1.7 | 0.49 | 1.00 |
| Pedestrian Life without Death | B38/S012345678/C2 | blooming, immortal | 0.07 / 0.35 / 0.84 | 0.738 | 0.001 | -, - | 0.677 | 0.00 | 0.000 | 1, 1 | 2 | 28096 | 1.8 | 0.68 | 0.44 |
| B368/S12578/C2 | B368/S12578/C2 |  | 0.02 / 0.02 / 0.02 | 0.002 | 0.001 | -, 2 | 0.194 | 0.00 | 0.193 | -, - | 1933 | 8 | 2.1 | 0.32 | 0.85 |
| Oils (strobing) | B014/S2/C2 |  | 1.00 / 1.00 / 1.00 | 0.017 | 0.994 | -, - | 0.463 | 0.00 | 0.921 | -, - | 109 | 369 | 1.8 | 0.45 | 0.09 |
| BelZhab | B23/S23/C8 |  | 0.36 / 1.00 / 1.00 | 0.157 | 0.645 | -, - | 0.158 | 0.48 | 0.645 | -, - | 1802 | 7 | 2.5 | 0.34 | 0.83 |
| Chenille | B24567/S05678/C6 |  | 0.07 / 0.09 / 0.09 | 0.000 | 0.000 | 1, 1 | 0.021 | 0.00 | 0.004 | -, - | 1683 | 1 | 1.1 | 0.19 | 1.00 |
| Frozen Spirals | B23/S356/C6 |  | 0.33 / 0.89 / 0.89 | 0.000 | 0.001 | 1, - | 0.000 | 0.00 | 0.000 | 1, 1 | 0 | 0 | 0.0 | 0.00 | 0.00 |
| Nova | B2478/S45678/C25 |  | 0.07 / 0.10 / 0.11 | 0.003 | 0.008 | -, 50 | 0.022 | 0.10 | 0.105 | -, - | 123 | 15 | 2.3 | 0.64 | 0.43 |
| Spirals | B234/S2/C5 | waves | 0.37 / 1.00 / 1.00 | 0.124 | 0.417 | -, 24 | 0.116 | 0.27 | 0.419 | -, - | 129 | 75 | 2.5 | 0.06 | 0.94 |
| Xtasy | B2356/S1456/C16 | waves | 0.36 / 1.00 / 1.00 | 0.050 | 0.650 | -, - | 0.067 | 0.76 | 0.867 | -, - | 651 | 9 | 3.4 | 0.14 | 0.97 |
| B23/S0145678/C8 | B23/S0145678/C8 | circuit | 0.37 / 1.00 / 1.00 | 0.362 | 0.551 | -, - | 0.322 | 0.44 | 0.606 | -, - | 2939 | 9 | 2.0 | 0.37 | 0.57 |
| Amoeba | B357/S1358/C2 | dense, organic | 0.01 / 0.01 / 0.01 | 0.000 | 0.001 | -, 2 | 0.383 | 0.00 | 0.400 | -, - | 681 | 47 | 1.8 | 0.31 | 0.74 |
| Day & Night | B3678/S34678/C2 | balanced, complement, domain | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 16, 1 | 0.014 | 0.00 | 0.006 | -, 16 | 76 | 17 | 1.6 | 0.59 | 0.53 |
| Grounded Life | B35/S23/C2 | balanced, life-like | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 2, 2 | 0.012 | 0.00 | 0.007 | -, 8 | 270 | 4 | 1.7 | 0.51 | 1.00 |
| Maze | B3/S12345/C2 | expanding, geometric, maze | 0.07 / 0.38 / 0.91 | 0.479 | 0.002 | -, - | 0.557 | 0.00 | 0.000 | 2, 6 | 10 | 4618 | 1.8 | 0.56 | 0.81 |
| Seeds | B2/S/C2 | explosive, phoenix | 0.25 / 1.00 / 1.00 | 0.209 | 0.420 | -, - | 0.210 | 0.00 | 0.421 | -, - | 4551 | 4 | 2.2 | 0.35 | 0.96 |
| Corrosion of Conformity | B3/S124/C2 |  | 0.03 / 0.08 / 0.23 | 0.072 | 0.051 | -, - | 0.333 | 0.00 | 0.296 | -, - | 2124 | 13 | 2.0 | 0.27 | 0.83 |
| Eppstein | B35/S236/C2 |  | 0.03 / 0.11 / 0.34 | 0.127 | 0.104 | -, - | 0.402 | 0.00 | 0.413 | -, - | 931 | 36 | 1.8 | 0.29 | 0.74 |
| Life SkyHigh | B368/S236/C2 |  | 0.02 / 0.08 / 0.23 | 0.067 | 0.049 | -, - | 0.322 | 0.00 | 0.302 | -, - | 1574 | 17 | 2.0 | 0.27 | 0.81 |
| SnowLife | B3/S1237/C2 |  | 0.06 / 0.35 / 0.90 | 0.308 | 0.209 | -, - | 0.355 | 0.00 | 0.267 | -, - | 1869 | 16 | 2.4 | 0.28 | 0.81 |
| IronLife | B36/S238/C2 |  | 0.02 / 0.03 / 0.04 | 0.002 | 0.002 | -, - | 0.043 | 0.00 | 0.030 | -, - | 562 | 6 | 1.8 | 0.42 | 0.91 |
| Pedestrian Flock | B38/S12/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 2, 2 | 0.036 | 0.00 | 0.001 | 4, 4 | 1276 | 2 | 1.6 | 0.49 | 1.00 |
| B2/S13/C2 | B2/S13/C2 |  | 0.33 / 1.00 / 1.00 | 0.314 | 0.361 | -, - | 0.312 | 0.00 | 0.361 | -, - | 3685 | 7 | 2.1 | 0.31 | 0.88 |
| Invertamaze (strobing) | B028/S0124/C2 |  | 1.00 / 1.00 / 1.00 | 0.173 | 0.691 | -, - | 0.437 | 0.00 | 0.014 | -, 24 | 4957 | 7 | 7.0 | 0.72 | 1.00 |
| BelZhab Sediment | B23/S145678/C8 | circuit | 0.36 / 1.00 / 1.00 | 0.370 | 0.539 | -, - | 0.263 | 0.47 | 0.643 | -, - | 1114 | 20 | 2.2 | 0.31 | 0.54 |
| Circuit Genesis | B1234/S2345/C8 |  | 0.59 / 1.00 / 1.00 | 0.524 | 0.001 | 24, - | 0.573 | 0.01 | 0.013 | -, - | 1 | 47551 | 1.8 | 0.57 | 0.79 |
| Glisserati | B245678/S035678/C7 |  | 0.14 / 0.34 / 0.34 | 0.000 | 0.000 | 1, 14 | 0.017 | 0.00 | 0.002 | -, - | 1382 | 1 | 0.0 | 0.00 | 1.00 |
| OrthoGo | B2/S3/C4 | traces | 0.08 / 0.17 / 0.17 | 0.000 | 0.000 | 1, 1 | 0.000 | 0.00 | 0.000 | 1, 1 | 0 | 0 | 0.0 | 0.00 | 0.00 |
| Sticks | B2/S3456/C6 | traces | 0.16 / 0.50 / 0.50 | 0.106 | 0.027 | 6, - | 0.220 | 0.12 | 0.184 | -, - | 716 | 26 | 2.0 | 0.24 | 0.69 |
| B3/S23/C3 | B3/S23/C3 |  | 0.01 / 0.01 / 0.01 | 0.001 | 0.000 | 1, 3 | 0.030 | 0.00 | 0.000 | 3, 3 | 488 | 5 | 1.2 | 0.49 | 1.00 |
| Anneal / Vote 4/5 | B4678/S35678/C2 | complement, domain, smoothing | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.006 | 0.00 | 0.000 | 6, 24 | 103 | 5 | 1.6 | 0.88 | 0.81 |
| Diamoeba | B35678/S5678/C2 | block-invariant, dense, diamond-growth, expanding, organic | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.000 | 0.00 | 0.001 | 2, 2 | 10 | 2 | 0.0 | 0.00 | 1.00 |
| HighLife | B36/S23/C2 | balanced, life-like, replicative | 0.02 / 0.02 / 0.02 | 0.000 | 0.000 | 2, 2 | 0.039 | 0.00 | 0.023 | -, - | 534 | 6 | 1.8 | 0.43 | 0.92 |
| Maze with Mice | B37/S12345/C2 | expanding, geometric, maze, mobile | 0.09 / 0.50 / 1.00 | 0.515 | 0.025 | -, - | 0.526 | 0.00 | 0.020 | -, - | 60 | 767 | 1.8 | 0.52 | 0.86 |
| Serviettes | B234/S/C2 | branching, explosive, phoenix | 0.36 / 1.00 / 1.00 | 0.374 | 0.747 | -, - | 0.373 | 0.00 | 0.746 | -, - | 433 | 72 | 1.8 | 0.33 | 0.81 |
| Shoots and Roots | B3/S245678/C2 |  | 0.02 / 0.05 / 0.14 | 0.093 | 0.003 | -, - | 0.718 | 0.00 | 0.010 | -, - | 2 | 39768 | 1.8 | 0.72 | 0.33 |
| Bugs | B3567/S15678/C2 |  | 0.03 / 0.20 / 0.66 | 0.628 | 0.008 | -, - | 0.991 | 0.00 | 0.007 | -, - | 1 | 82169 | 1.8 | 0.99 | 0.00 |
| LowDeath | B368/S238/C2 |  | 0.02 / 0.03 / 0.05 | 0.002 | 0.001 | -, - | 0.049 | 0.00 | 0.036 | -, - | 627 | 6 | 1.8 | 0.41 | 0.91 |
| EightFlock | B3/S128/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 2, 1 | 0.036 | 0.00 | 0.001 | 4, 4 | 1300 | 2 | 1.6 | 0.50 | 1.00 |
| Slow Blob | B367/S125678/C2 |  | 0.02 / 0.04 / 0.09 | 0.065 | 0.003 | -, - | 0.975 | 0.00 | 0.006 | -, - | 5 | 18201 | 1.8 | 0.97 | 0.01 |
| Lifeguard 1 | B48/S234/C2 |  | 0.01 / 0.01 / 0.01 | 0.001 | 0.000 | 2, 1 | 0.142 | 0.00 | 0.002 | 60, 6 | 1530 | 8 | 2.1 | 0.50 | 0.91 |
| B2/S2345/C2 | B2/S2345/C2 | maze | 0.34 / 1.00 / 1.00 | 0.554 | 0.003 | 2, 4 | 0.518 | 0.00 | 0.004 | 36, 4 | 23 | 1867 | 1.8 | 0.52 | 0.85 |
| Neon Blobs (strobing) | B08/S4/C2 |  | 1.00 / 1.00 / 1.00 | 0.266 | 0.512 | -, - | 0.259 | 0.00 | 0.471 | -, - | 3352 | 6 | 2.2 | 0.36 | 0.55 |
| Bloomerang | B34678/S234/C24 |  | 0.14 / 0.71 / 1.00 | 0.123 | 0.624 | -, - | 0.132 | 0.54 | 0.611 | -, - | 931 | 12 | 2.7 | 0.30 | 0.80 |
| Ebb & Flow | B36/S012478/C18 |  | 0.01 / 0.02 / 0.04 | 0.008 | 0.015 | -, - | 0.218 | 0.48 | 0.533 | -, - | 7831 | 2 | 2.1 | 0.39 | 0.97 |
| Glissergy | B245678/S035678/C5 | traces | 0.21 / 0.70 / 0.91 | 0.011 | 0.029 | -, - | 0.034 | 0.05 | 0.083 | -, - | 1709 | 2 | 3.1 | 0.33 | 0.98 |
| Prairie on Fire | B34/S345/C6 |  | 0.04 / 0.20 / 0.60 | 0.076 | 0.088 | -, - | 0.123 | 0.11 | 0.176 | -, - | 462 | 22 | 1.9 | 0.35 | 0.72 |
| Swirl | B34/S23/C8 |  | 0.01 / 0.02 / 0.03 | 0.001 | 0.000 | 1, 1 | 0.025 | 0.00 | 0.001 | 32, 32 | 493 | 4 | 1.6 | 0.52 | 1.00 |
| B3456/S235678/C9 | B3456/S235678/C9 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.018 | 0.00 | 0.000 | 1, 1 | 367 | 4 | 0.0 | 0.00 | 1.00 |
| AntiLife (strobing) | B0123478/S01234678/C2 | complement, strobing | 1.00 / 1.00 / 1.00 | 0.950 | 0.030 | -, - | 0.951 | 0.00 | 0.029 | -, - | 3 | 49300 | 1.8 | 0.95 | 0.03 |
| DotLife | B3/S023/C2 | expanding, explosive, life-like | 0.02 / 0.05 / 0.12 | 0.014 | 0.010 | -, - | 0.160 | 0.00 | 0.133 | -, - | 2030 | 7 | 2.1 | 0.37 | 0.86 |
| Iceballs | B25678/S5678/C2 | dense, diamond-growth, organic | 0.29 / 1.00 / 1.00 | 0.324 | 0.469 | -, - | 0.260 | 0.00 | 0.501 | -, - | 4858 | 4 | 2.1 | 0.33 | 0.94 |
| Mazectric | B3/S1234/C2 | geometric, maze | 0.09 / 0.52 / 1.00 | 0.499 | 0.004 | -, - | 0.502 | 0.00 | 0.003 | 12, - | 140 | 299 | 1.8 | 0.49 | 0.95 |
| Stains | B3678/S235678/C2 | saturating | 0.03 / 0.03 / 0.03 | 0.023 | 0.000 | 6, 2 | 0.980 | 0.00 | 0.001 | 6, 6 | 1 | 81264 | 1.8 | 0.98 | 0.01 |
| Dance | B34/S35/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.001 | -, 2 | 0.424 | 0.00 | 0.492 | -, - | 712 | 49 | 1.8 | 0.38 | 0.73 |
| Cheerios | B35678/S34567/C2 |  | 0.12 / 0.63 / 1.00 | 0.700 | 0.353 | -, - | 0.711 | 0.00 | 0.352 | -, - | 3 | 19670 | 1.8 | 0.71 | 0.16 |
| Mazectric with Mice | B37/S1234/C2 |  | 0.09 / 0.53 / 1.00 | 0.490 | 0.023 | -, - | 0.492 | 0.00 | 0.017 | -, - | 306 | 133 | 1.8 | 0.47 | 0.94 |
| LowLife | B3/S13/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 2 | 0.030 | 0.00 | 0.007 | 60, 20 | 978 | 3 | 2.1 | 0.49 | 1.00 |
| DrighLife | B367/S23/C2 |  | 0.02 / 0.04 / 0.05 | 0.003 | 0.002 | -, 2 | 0.100 | 0.00 | 0.084 | -, - | 968 | 9 | 2.0 | 0.38 | 0.86 |
| HoneyLife | B38/S238/C2 |  | 0.02 / 0.03 / 0.04 | 0.000 | 0.000 | 1, 1 | 0.042 | 0.00 | 0.026 | -, - | 612 | 6 | 1.6 | 0.44 | 0.94 |
| B3/S2/C2 | B3/S2/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 2 | 0.004 | 0.00 | 0.004 | 2, 2 | 98 | 3 | 0.6 | 0.25 | 1.00 |
| Brian's Brain | B2/S/C3 | traces | 0.20 / 0.90 / 1.00 | 0.019 | 0.058 | -, - | 0.022 | 0.02 | 0.072 | -, - | 838 | 2 | 8.3 | 0.20 | 1.00 |
| Bombers | B24/S345/C25 | traces | 0.14 / 0.64 / 0.73 | 0.016 | 0.096 | -, - | 0.024 | 0.11 | 0.137 | -, - | 339 | 6 | 2.3 | 0.46 | 0.84 |
| Ebb & Flow II | B37/S012468/C18 |  | 0.01 / 0.02 / 0.04 | 0.007 | 0.014 | -, - | 0.222 | 0.47 | 0.535 | -, - | 7914 | 2 | 2.2 | 0.39 | 0.97 |
| Incredible Machines | B2/S345/C6 |  | 0.10 / 0.27 / 0.27 | 0.000 | 0.000 | 1, 6 | 0.024 | 0.03 | 0.049 | -, - | 379 | 5 | 2.1 | 0.42 | 0.83 |
| RainZha | B23/S2/C8 | waves | 0.36 / 1.00 / 1.00 | 0.078 | 0.349 | -, - | 0.110 | 0.44 | 0.594 | -, - | 568 | 16 | 3.2 | 0.17 | 0.90 |
| ThrillGrill | B34/S1234/C48 |  | 0.15 / 0.70 / 1.00 | 0.506 | 0.023 | -, - | 0.450 | 0.25 | 0.298 | -, - | 770 | 48 | 3.9 | 0.26 | 0.95 |
| B37/S3458/C4 | B37/S3458/C4 |  | 0.02 / 0.05 / 0.10 | 0.007 | 0.006 | -, 8 | 0.133 | 0.06 | 0.115 | -, - | 593 | 19 | 2.0 | 0.37 | 0.75 |
| Assimilation | B345/S4567/C2 | block-invariant, dense, diamond-domain | 0.01 / 0.01 / 0.01 | 0.008 | 0.001 | 2, 2 | 0.761 | 0.00 | 0.009 | -, 24 | 1 | 63131 | 1.8 | 0.76 | 0.29 |
| DryLife | B37/S23/C2 | expanding, explosive, life-like | 0.02 / 0.04 / 0.08 | 0.006 | 0.004 | -, - | 0.063 | 0.00 | 0.048 | -, - | 813 | 6 | 2.0 | 0.41 | 0.90 |
| InverseLife (strobing) | B0123478/S34678/C2 | complement, strobing | 1.00 / 1.00 / 1.00 | 0.865 | 0.124 | -, - | 0.862 | 0.00 | 0.124 | -, - | 21 | 3592 | 1.8 | 0.86 | 0.11 |
| Morley / Move | B368/S245/C2 | fast-settling, mobile, spaceship-rich | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 2, 4 | 0.005 | 0.00 | 0.005 | -, - | 91 | 5 | 1.8 | 0.87 | 0.87 |
| Star Trek | B3/S0248/C2 | mobile, spaceship-rich | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 2, 4 | 0.017 | 0.00 | 0.003 | 4, 4 | 1129 | 1 | 1.1 | 0.43 | 0.98 |
| Blinkers | B345/S2/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 4 | 0.002 | 0.00 | 0.003 | 4, 4 | 53 | 3 | 1.7 | 0.63 | 0.97 |
| Holstein | B35678/S4678/C2 | domain | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.000 | 0.00 | 0.000 | 2, 2 | 5 | 3 | 0.0 | 0.00 | 1.00 |
| Electrified Maze | B45/S12345/C2 |  | 0.01 / 0.01 / 0.01 | 0.003 | 0.000 | -, - | 0.517 | 0.00 | 0.163 | -, - | 38 | 1144 | 1.8 | 0.52 | 0.76 |
| Lifeguard 2 | B3/S4567/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.000 | 0.00 | 0.001 | 2, 2 | 5 | 8 | 1.6 | 0.65 | 0.59 |
| 2x2 2 | B3678/S1258/C2 |  | 0.01 / 0.02 / 0.03 | 0.002 | 0.002 | -, - | 0.183 | 0.00 | 0.185 | -, - | 1939 | 8 | 2.1 | 0.32 | 0.86 |
| HoneyFlock | B38/S128/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.036 | 0.00 | 0.001 | 4, 4 | 1293 | 2 | 1.5 | 0.48 | 1.00 |
| B3678/S23/C2 | B3678/S23/C2 |  | 0.02 / 0.03 / 0.05 | 0.004 | 0.004 | -, - | 0.115 | 0.00 | 0.102 | -, - | 1128 | 8 | 2.0 | 0.38 | 0.85 |
| Star Wars | B2/S345/C4 | traces | 0.05 / 0.08 / 0.08 | 0.000 | 0.000 | 4, 12 | 0.014 | 0.01 | 0.024 | -, - | 224 | 5 | 2.3 | 0.40 | 0.85 |
| Brain 6 | B246/S6/C3 |  | 0.14 / 0.54 / 0.55 | 0.027 | 0.073 | -, 1 | 0.049 | 0.05 | 0.142 | -, - | 1822 | 2 | 3.8 | 0.28 | 0.99 |
| Faders | B2/S2/C25 |  | 0.20 / 0.94 / 1.00 | 0.021 | 0.368 | -, - | 0.021 | 0.33 | 0.361 | -, - | 566 | 3 | 2.5 | 0.46 | 0.95 |
| Lava | B45678/S12345/C8 |  | 0.01 / 0.01 / 0.01 | 0.003 | 0.003 | -, - | 0.482 | 0.41 | 0.538 | -, - | 467 | 86 | 1.8 | 0.45 | 0.69 |
| Rake | B2678/S3467/C6 |  | 0.10 / 0.43 / 0.53 | 0.021 | 0.057 | -, - | 0.051 | 0.08 | 0.130 | -, - | 516 | 8 | 2.2 | 0.37 | 0.70 |
| Transers | B26/S345/C5 | traces | 0.06 / 0.08 / 0.08 | 0.000 | 0.002 | 30, 5 | 0.009 | 0.01 | 0.018 | 60, - | 174 | 4 | 1.6 | 0.47 | 0.86 |
| B1/S1/C5 | B1/S1/C5 |  | 0.58 / 1.00 / 1.00 | 0.198 | 0.646 | -, - | 0.196 | 0.39 | 0.646 | -, - | 6083 | 3 | 2.3 | 0.38 | 0.97 |
| B25/S4 | B25/S4/C2 | explosive, replicative | 0.29 / 1.00 / 1.00 | 0.270 | 0.485 | -, - | 0.271 | 0.00 | 0.485 | -, - | 4579 | 5 | 2.1 | 0.33 | 0.94 |
| EightLife | B3/S238/C2 | balanced, life-like | 0.02 / 0.03 / 0.05 | 0.003 | 0.002 | -, 2 | 0.051 | 0.00 | 0.030 | -, - | 742 | 6 | 1.8 | 0.42 | 0.94 |
| Life without Death | B3/S012345678/C2 | blooming, expanding, immortal, saturating | 0.06 / 0.28 / 0.68 | 0.524 | 0.001 | -, - | 0.663 | 0.00 | 0.000 | 1, 1 | 1 | 55003 | 1.8 | 0.66 | 0.49 |
| Oscillators Rule | B45/S1235/C2 | oscillatory, settling | 0.01 / 0.01 / 0.01 | 0.001 | 0.000 | 2, 3 | 0.079 | 0.00 | 0.004 | 24, 24 | 2087 | 3 | 2.1 | 0.56 | 0.96 |
| Walled Cities | B45678/S2345/C2 | compartmentalized | 0.01 / 0.01 / 0.01 | 0.003 | 0.002 | -, - | 0.533 | 0.00 | 0.422 | -, - | 35 | 1302 | 1.8 | 0.53 | 0.42 |
| Spiral and Polygonal Growth | B34568/S15678/C2 |  | 0.02 / 0.04 / 0.10 | 0.091 | 0.003 | -, 4 | 0.978 | 0.00 | 0.014 | 4, 4 | 1 | 81088 | 1.8 | 0.98 | 0.01 |
| Geology | B3578/S24678/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 2, 1 | 0.281 | 0.00 | 0.239 | -, - | 334 | 70 | 1.9 | 0.31 | 0.55 |
| Rings 'n' Slugs | B56/S14568/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.024 | 0.00 | 0.000 | 1, 1 | 985 | 2 | 1.6 | 0.18 | 1.00 |
| Never Happy | B345/S0456/C2 |  | 0.02 / 0.02 / 0.02 | 0.012 | 0.001 | 6, 2 | 0.715 | 0.00 | 0.015 | -, - | 1 | 59300 | 1.8 | 0.71 | 0.44 |
| LowDeath without Death | B368/S012345678/C2 | blooming, immortal | 0.08 / 0.50 / 0.99 | 0.957 | 0.001 | -, - | 0.943 | 0.00 | 0.000 | 1, 1 | 2 | 58690 | 1.8 | 0.94 | 0.03 |
| DryFlock | B37/S12/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 2, 1 | 0.035 | 0.00 | 0.001 | 4, 4 | 1229 | 2 | 1.6 | 0.49 | 1.00 |
| B378/S2458/C2 | B378/S2458/C2 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 4, 2 | 0.007 | 0.00 | 0.005 | 4, 4 | 123 | 4 | 1.6 | 0.79 | 0.90 |
| Banners | B3457/S2367/C5 |  | 0.02 / 0.05 / 0.07 | 0.001 | 0.000 | 1, 1 | 0.020 | 0.00 | 0.002 | -, 60 | 402 | 4 | 1.8 | 0.63 | 1.00 |
| Burst | B3468/S0235678/C9 |  | 0.01 / 0.01 / 0.01 | 0.000 | 0.000 | 1, 1 | 0.039 | 0.00 | 0.001 | 36, 36 | 1821 | 2 | 1.2 | 0.50 | 1.00 |
| Fireworks | B13/S2/C21 | waves | 0.59 / 1.00 / 1.00 | 0.048 | 0.685 | -, - | 0.054 | 0.75 | 0.800 | -, - | 1378 | 3 | 2.5 | 0.42 | 0.94 |
| Lines | B458/S012345/C3 |  | 0.01 / 0.01 / 0.01 | 0.003 | 0.000 | 42, 6 | 0.526 | 0.01 | 0.040 | -, - | 6 | 7274 | 1.8 | 0.53 | 0.90 |
| SediMental | B25678/S45678/C4 |  | 0.11 / 0.32 / 0.32 | 0.005 | 0.000 | -, 52 | 0.176 | 0.02 | 0.046 | -, - | 267 | 55 | 1.7 | 0.65 | 0.12 |
| Transers II | B26/S0345/C6 | traces | 0.20 / 0.73 / 0.75 | 0.007 | 0.009 | -, - | 0.024 | 0.03 | 0.039 | -, - | 1295 | 2 | 2.7 | 0.41 | 0.96 |
| B2/S34568/C10 | B2/S34568/C10 |  | 0.11 / 0.49 / 0.54 | 0.017 | 0.014 | 20, 20 | 0.142 | 0.16 | 0.202 | -, - | 830 | 14 | 2.1 | 0.36 | 0.72 |
