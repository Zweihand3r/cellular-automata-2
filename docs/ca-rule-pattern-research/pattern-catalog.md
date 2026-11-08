# Pattern Catalog Research

This is a source catalog and curation recommendation, not a claim that every
listed file has already been converted into the app's seed format.

The post-first-tranche bulk review is in
[Pattern catalogue expansion, September 2026](catalogue-expansion-2026-09.md).
It owns the dynamic-first queue, dated runtime-promotion status, duplicate audit,
and separate rights/topology gates. This document owns source-pattern inventories
and coverage gaps.

The labels *current* and *new* refer to the preset snapshot audited on
2026-08-12. Later runtime catalogue work does not change the historical
coverage result recorded here.

## Selection Rules

| Band | Initial bounding box | Intended use |
| --- | --- | --- |
| Brush | at most `64 x 64` | Quick stamps, small objects, compact curiosities |
| Seed | at most `512 x 512` | Whole-grid or local designed seeds |
| Showcase | at most `2048 x 2048` | Guns, rakes, puffers, breeders, large collections |

The limit applies independently to width and height. Population and eventual
growth are not bounded by it.

A finite pattern is accepted only for its exact complete rule. Standard
Generations RLEs may use `A`, `B`, and later state letters; those refractory
states are part of the phase and must be preserved. Binary-only storage is
valid only for source phases that actually contain the live state alone.

## Conway Selection Baseline

Conway's Life has far more documented objects than the rest of the catalog
combined. The first curated baseline therefore favors breadth over archive
coverage: five still lifes, five oscillators, four spaceships, three finite
transients, one gun, and one puffer. This is enough to exercise stationary,
periodic, translating, long-lived, emitting, and debris-producing behavior
without attempting to mirror LifeWiki.

The current selection, dimensions, credits, and rule keys belong in
[patternDefinitions.ts](../../src/constants/patterns/patternDefinitions.ts),
while normalized payloads live as individual files under
[src/assets/patterns](../../src/assets/patterns). This document instead retains
the broader candidate pool and research gaps. Primary Conway object facts are
available through
[LifeWiki](https://conwaylife.com/wiki/Main_Page), while the pinned Golly
distribution supplies larger verified constructions.

### Screen-fit Life growth patterns

These are all in Golly's pinned `Patterns/Life` corpus.

| Source file | Type | Initial box | Band |
| --- | --- | ---: | --- |
| `Breeders/20-cell-quadratic-growth.rle` | small-population quadratic-growth seed | `97 x 33` | Seed |
| `Breeders/breeder.lif` | Gosper's original breeder | `749 x 338` | Showcase |
| `Breeders/c4-diag-switch-engines.rle` | diagonal switch-engine breeder | `152 x 94` | Seed |
| `Breeders/p100-H-channel-breeder.rle` | c/2 Herschel-channel breeder | `647 x 262` | Showcase |
| `Breeders/pi-blink-breeder1.rle` | quadratic-growth breeder | `741 x 205` | Showcase |
| `Breeders/pi-blink-breeder2.rle` | second pi/blinker breeder | `957 x 237` | Showcase |
| `Breeders/spacefiller.rle` | quadratic spacefiller | `49 x 26` | Brush |
| `Breeders/quartermax.rle` | quarter-plane quadratic spacefiller | `108 x 60` | Seed |
| `Breeders/switch-engine-breeder.rle` | switch-engine breeder | `85 x 164` | Seed |
| `Breeders/switch-engine-breeder-MR.rle` | block-based switch-engine breeder construction | `221 x 173` | Seed |
| `Breeders/p90-rake-factory.rle` | stationary rake-factory breeder | `288 x 129` | Seed |
| `Breeders/rake-breeder.rle` | type-MMM rake breeder | `398 x 405` | Seed |
| `Breeders/LWSS-breeder.rle` | LWSS breeder | `1640 x 619` | Showcase |
| `Puffers/puffer-train.rle` | classic puffer | `5 x 18` | Brush |
| `Rakes/basic-rakes.rle` | rake collection | `263 x 79` | Seed |
| `Rakes/spider-rake.rle` | rake | `500 x 127` | Seed |

Source: [Golly Life patterns](https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05/Patterns/Life).

## Moore-8 C2: Exact Golly Candidates

This table is the best compact import queue outside ordinary Conway Life. It
includes current rules and clearly labeled rule candidates.

| Complete rule | Source file | Source description | Initial box | Status |
| --- | --- | --- | ---: | --- |
| `B34/S34/C2` | `34-oscillators.rle` | oscillator collection | `91 x 167` | Current rule |
| `B3578/S23/C2` | `b3578s23-2d-replicator.rle` | clean 2D replicator | `7 x 7` | New rule candidate |
| `B017/S01/C2` | `binary-counter-and-iterated-log-gun.rle` | backrake breeders, counter, iterated-log gun | `136 x 202` | New B0 rule candidate |
| `B3/S45678/C2` | `coral.rle` | authored Coral seed | `17 x 17` | Current rule |
| `B3678/S34678/C2` | `Day-and-Night-gun-and-antigun.rle` | p400 gun/anti-gun | `107 x 80` | Current rule |
| `B37/S23/C2` | `drylife-p480-rake-gun.rle` | p480 rake gun | `592 x 354` | Current rule, Showcase |
| `B3457/S4568/C2` | `gems-c5648-spaceship.rle` | c/5648 spaceship | `12 x 14` | Current rule |
| `B36/S23/C2` | `highlife-c98o-spaceship-p1728-gun.rle` | c/98 ship and p1728 gun | `583 x 546` | Current rule, Showcase |
| `B36/S23/C2` | `HighLife-replicator-spaceship.rle` | c/18 replicator-based ship | `588 x 601` | Current rule, Showcase |
| `B0124/S025/C2` | `mortality.rle` | B0 rake-rich construction | `17 x 17` | New B0 rule lead |
| `B013568/S01/C2` | `p168-knightship.rle` | p168 knightship | `7 x 4` | New B0 rule lead |
| `B38/S23/C2` | `pedestrian-life-oblique-rake-gun.rle` | oblique rake gun | `314 x 280` | Current rule |
| `B1357/S1357/C2` | `replicator.rle` | every finite pattern replicates | `13 x 6` | Current rule |
| `B34568/S15678/C2` | `spiral-growth.rle` | 1/2/3/4/5/6/8/12-plow spiral set | `217 x 240` | Current rule |
| `B36/S245/C2` | `sqrt-replicator.rle` | nonstandard replicator | `3 x 19` | Current rule |
| `B013468/S023/C2` | `waffle-rake.rle` | B0 rake/breeder/wickstretcher | `90 x 28` | New B0 rule lead |
| `B345/S5/C2` | `white-whale.rle` | p160,000,346 oscillator | `19 x 29` | Current rule |

Source root: [Golly Life-Like patterns](https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05/Patterns/Life-Like).

The MCell Life corpus adds object-rich directories for 34 Life, Day & Night,
Diamoeba, HighLife, Morley/Move, and Seeds. It also supplies authored seeds for
2x2, Amoeba, Assimilation, Coagulations, Coral, Fredkin (Diakonov's
replicator), Gnarl, InverseLife, Life without Death/Flakes, Maze, Mazectric,
Pseudo Life, Serviettes, Stains, and Walled Cities. Source:
[MCell Life patterns](https://github.com/MiDevel/mcell-webapp/tree/c06c27d62ccf8044fde41002aa0732bf4738f008/data/patterns/Life).

### Exact community phases outside the packaged corpora

| Complete rule | Pattern | Initial box | Catalog status | Source |
| --- | --- | ---: | --- | --- |
| `B3/S023/C2` | two billiard tables plus a one-time turner | `24 x 17` | Current DotLife | [Discovery post](https://conwaylife.com/forums/viewtopic.php?p=13441) |
| `B38/S23/C2` | glider gun | `22 x 16` | Current Pedestrian Life | [Discovery post](https://conwaylife.com/forums/viewtopic.php?p=13441) |
| `B378/S2458/C2` | p7 oscillator | `8 x 8` | New rule candidate | [Discovery thread](https://conwaylife.com/forums/viewtopic.php?p=96710) |
| `B378/S2458/C2` | orthogonal spaceship | `12 x 9` | New rule candidate | [Discovery thread](https://conwaylife.com/forums/viewtopic.php?p=96710) |

### Moore-8 current-rule coverage gap

No eligible, general-plane, in-limit standalone object file was located in the
inspected Golly and MCell corpora for the following current presets. Some have
behavior claims, community discoveries, a torus-dependent phase, or a source
whose initial box exceeds the limit; the statement here is only about the
screen-size-bounded import queue assembled in this pass:

Anneal / Vote 4/5; AntiLife; B25/S4; Bacteria; EightLife; Flock;
Grounded Life; Iceballs; Live Free or Die; Majority / Vote; Maze with
Mice; Oscillators Rule; Star Trek; H-trees; Fuzz; Snakeskin; Corrosion of
Conformity; Shoots and Roots; Dance; Blinkers; Gems Minor; Land Rush; Eppstein;
Bugs; Cheerios; Holstein; Geology; Virus; Castles; Life SkyHigh; LowDeath;
Mazectric with Mice; Electrified Maze; Rings 'n' Slugs; Feux; Forrest of Ls;
Magnezones; SnowLife; EightFlock; LowLife; Lifeguard 2; Never Happy; Land Rush
2; HighFlock; IronFlock; IronLife; Slow Blob; DrighLife; 2x2 2; LowDeath
without Death; DryLife without Death; Plow World; Pedestrian Life without
Death; Pedestrian Flock; HoneyLife; Lifeguard 1; Wickstretcher and the
Parasites; Oils; Invertamaze; Neon Blobs.

That is a legitimate result. These rules can still use the shared procedural
seeds, but they should not be assigned an invented "glider" or "oscillator."

### New Moore-8 C2 candidate coverage

The in-limit exact phases located for proposed additions are already listed
above for `B3578/S23`, `B017/S01`, `B0124/S025`, `B013568/S01`,
`B013468/S023`, and `B378/S2458`. The only located `B026/S1` collection is
over the limit and appears in the exclusions below.

No eligible import-ready phase was located for the other proposed C2 rules:
`B38/S128`, `B37/S12`, `B368/S128`, `B368/S12578`, `B2/S13`, `B2/S2345`,
`B3/S2`, `B3678/S23`, `B12678/S15678`, `B35/S2467`, `B356/S23`,
`B2/S23456`, `B2/S2345678`, `B01245/S01245`, or `B3/S2378`. Their rule-level
evidence remains useful, but it should not be mistaken for a sourced seed.

## Moore-8 Generations: Exact Golly Candidates

Golly uses `S/B/C` in these RLE headers; the table is converted to project
`B/S/C` order.

| Complete rule | Source file | What it is | Initial box | Catalog status |
| --- | --- | --- | ---: | --- |
| `B34578/S237/C4` | `9-43-at-knight-rake-gun.rle` | rake gun using `9c/43` and knightships | `842 x 938` | Current |
| `B3/S23/C3` | `b3-s23-g3-spaceship-breeder.rle` | spaceship breeder | `1332 x 1903` | New rule |
| `B3/S23/C3` | `g3b3s23-breeder.rle` | alternative breeder | `1443 x 1705` | New rule |
| `B3457/S2367/C5` | `banner.rle` | Banner seed | `23 x 18` | Current |
| `B34678/S234/C24` | `bloomerang.rle` | Bloomerang seed | `5 x 5` | Current |
| `B3468/S0235678/C9` | `burst.rle` | Burst seed/oscillatory decay | `25 x 25` | Current |
| `B378/S124567/C4` | `caterpillars.rle` | Caterpillars seed | `67 x 102` | Current |
| `B3/S345/C6` | `delta.rle` | Living on the Edge seed | `13 x 10` | Current |
| `B36/S012478/C18` | `ebb-and-flow.rle` | Ebb & Flow seed | `12 x 15` | Current |
| `B13/S2/C21` | `fireworks.rle` | sparse authored sample seed | `108 x 100` | Current |
| `B1/S1/C5` | `flying-sierpinski.rle` | single-cell replicative seed | `1 x 1` | New rule |
| `B45678/S12345/C8` | `lava.rle` | Lava seed | `242 x 140` | Current |
| `B458/S012345/C3` | `lines.rle` | line-forming circular seed | `99 x 99` | Current |
| `B3/S01245678/C8` | `meteor-guns.rle` | meteor-emitting seed | `23 x 19` | Current |
| `B2478/S45678/C25` | `nova.rle` | Nova seed | `14 x 40` | Current |
| `B3456/S235678/C9` | `p8009-gun.rle` | p8009 gun emitting eight `3c/13` ships | `17 x 17` | New rule |
| `B234/S2/C5` | `perfect-spiral.rle` | perfect spiral | `4 x 4` | Current |
| `B37/S3458/C4` | `sawfish.rle` | natural puffer engine | `8 x 10` | New rule |
| `B25678/S45678/C4` | `sedimental.rle` | SediMental seed | `100 x 94` | Current |
| `B25/S03467/C6` | `snake-square-oscillators.rle` | filled-square oscillator collection | `255 x 91` | Current |
| `B2/S345/C4` | `steeplechase.rle` | Star Wars p20 | `137 x 58` | Current |
| `B26/S345/C5` | `transers.rle` | Transers seed | `4 x 27` | Current |
| `B2/S34568/C10` | `unusual-ruler.rle` | four-cell/block ruler-growth seed | `2 x 2` | New rule |
| `B2/S/C3` | `what-a-mess.rle` | Brian's Brain puffer | `13 x 20` | Current |

Source: [Golly Generations patterns](https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05/Patterns/Generations).

Snake's filled odd squares are particularly good brush patterns. The Golly
comments identify periods for `1 x 1`, `3 x 3`, `5 x 5`, `7 x 7`, `9 x 9`,
`11 x 11`, `13 x 13`, and `15 x 15`, ranging from p12 to p21,858,777,744.
Store the individual square phases rather than the full demonstration stamp.

The MCell corpus has 579 files across 45 Moore-8 Generations rule-family
directories. Those directories contain 50 distinct complete `B/S/C`
configurations because Sticks and Worms mix state counts. Exact file headers,
not folder names, are authoritative.
Together with Golly's `9:43 at Knight` phase, this covered all 46 presets in
the snapshot audited here. The five later Golly-backed additions bring the
current application total to 51, each with at least one source phase. The
largest declared MCell board in that corpus is `500 x 400`, so every authored
file is within the 2K screen criterion. Particularly rich directories include
Brian's Brain, Brain 6, Burst/Burst II, Ebb & Flow II, Rake, Snake, Star Wars,
and Transers II. They contain explicitly named ships, guns, puffers,
oscillators, emitters, stretchers, and collision studies.
Source: [MCell Generations patterns](https://github.com/MiDevel/mcell-webapp/tree/c06c27d62ccf8044fde41002aa0732bf4738f008/data/patterns/Generations).

## von Neumann 4 Patterns

| Complete rule | Candidate | Initial size/source | Evidence |
| --- | --- | --- | --- |
| `B13/S13/C2` | any small finite motif; single cell is the minimal demonstration | `1 x 1` | Parity replicator |
| `B13/S024/C2` | single cell / MCell parity demonstration | compact | Fredkin parity growth |
| `B1/S0/C2` | several diagonally adjacent cells | compact | Golly LtL Gnarl description |
| `B1/S01234/C2` | single cell | `1 x 1` | Ulam-Warburton growth seed |
| `B234/S123/C2` | MCell `Pictures.mcl` | declared `250 x 250` board | Authored seed |
| `B123/S2/C7` | MCell `Cyclish.mcl` | declared `200 x 200` board | Authored seed |
| `B1/S/C25` | MCell `Frost N.mcl` | `1 x 1` pattern on `300 x 300` board | Authored seed |
| `B234/S123/C9` | MCell `PicturesH 01.mcl` and `PicturesH 02.mcl` | declared `300 x 300` boards | Authored seeds |

The single-cell growth rules are useful brushes even though they are not
spaceships or oscillators. Pictures/Cyclish/Frost patterns come from
[MCell's Weighted Life directory](https://github.com/MiDevel/mcell-webapp/tree/c06c27d62ccf8044fde41002aa0732bf4738f008/data/patterns/Weighted%20Life),
but their zero diagonal weights make the von Neumann conversion exact.

## Current Range-2 Patterns

### Moore 24

| Complete rule | Exact candidates | Dimensions | Evidence |
| --- | --- | --- | --- |
| `B6-7,13-14,18-19,22/S4,6-7,22-24/C2` | `OSC_1-10`, `SHIP_1-7` | oscillators `2 x 3` through `20 x 20`; ships `4 x 5` through `8 x 8` | CAViewer exact collection |
| `B7-8/S7-10/C2` Minibugs | photon collection and `c/5` backrake | reported collection starts `141` cells wide | Exact forum RLE; community source |
| `B4/S10-19/C2` Pigs | illustrated starts only | small visual examples | Behavior/secondary; not import-ready in this pass |
| `B4/S1/C2` and three current C5/C40 experiments | no exact finite-object file located | n/a | Secondary behavior only |

Source: [CAViewer Moore-24 collection](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad/rules/HROT/R2%2CC2%2CS4%2C6-7%2C22-24%2CB6-7%2C13-14%2C18-19%2C22%2CNM)
and [ConwayLife HROT/LtL posts](https://conwaylife.com/forums/search.php?author_id=2299&sr=posts).

### von Neumann 12

| Complete rule | Exact candidates | Dimensions | Evidence |
| --- | --- | --- | --- |
| `B3/S2/C2` | `(5,4)c/16` ship; 11-speed ship collection | `4 x 4`; collection `231 x 169` | Exact forum RLE |
| `B3,9/S2/C2` | `OSC_4-12`, `SHIP_1-8`, `PUFF_1` | exact oscillators `3 x 3` through `29 x 29`; ships up to `41 x 32`; puffer `7 x 8` | CAViewer exact files |
| `B3,6,11/S3,5,10/C3` | replicator; p184 gun and ship collection | `9 x 12`; `424 x 351` | Exact forum RLE |
| `B3-4,10/S2,5-9/C6` | `DIE_1`, `SL_1`, `SHIP_1-4` | `3 x 3` through `15 x 88` | CAViewer exact collection |

In CAViewer's `B3,9/S2/C2` directory, `OSC_1`, `OSC_2`, and `OSC_3` use
`S2,8`, not `S2`; they are incompatible variants and are excluded above.

Sources: [range-2 von Neumann ship discussion](https://conwaylife.com/forums/search.php?author_id=2299&sr=posts),
[replicator/p184 gun post](https://conwaylife.com/forums/viewtopic.php?f=11&t=6769), and
[CAViewer HROT collections](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad/rules).

## New-Neighborhood Pattern Sets

### Range-2 Checkerboard 12, `B3,8/S2-3/C5`

The complete CAViewer set is small enough to curate as a unit:

| Files | Objects | Initial boxes |
| --- | --- | --- |
| `OSC_1-5` | p5, p6, p9, p18, rotating p24 | `6 x 10`, `7 x 7`, `14 x 9`, `8 x 6`, `5 x 8` |
| `SHIP_1-8` | speeds from photon/c through `(1,7)c/14` and `7c/171` | `5 x 3` through `18 x 8`, plus `5 x 13` |
| `PUFF_1` | orthogonal puffer | `45 x 13` |
| `RAKE_1` | diagonal rake | `35 x 35` |

All are Brush-sized. Source: [CAViewer Checkerboard Pedestrian Life](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad/rules/HROT%20Generations/R2%2CC5%2CS2-3%2CB3%2C8%2CNB).

### Range-2 Hexagonal 18

For `R2,C2,S5-8,12,16-18,B6,16-18,NH`, CAViewer supplies:

- `OSC_1-9`: periods 2, 3, 4, 5, 6, 7, 8, 9, and 24; boxes from
  `2 x 3` to `23 x 23`.
- `SHIP_1`: `c/2` orthogonal, `7 x 4`.
- `SHIP_2`: `3c/6` orthogonal, `4 x 5`.

All are Brush-sized. Source: [CAViewer R2 Hex collection](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad/rules/HROT/R2%2CC2%2CS5-8%2C12%2C16-18%2CB6%2C16-18%2CNH).

### Range-1 Hexagonal 6

HighHexLife `B25/S34/C2` has the strongest two-state set found:

| Candidate | Initial box |
| --- | ---: |
| compact documented spaceship | `7 x 14` |
| `c/8` spaceship | `14 x 24` |
| `c/6` spaceship | `23 x 23` |
| `c/3` diagonal spaceship | `27 x 26` |
| compact puffer | `7 x 11` |
| multi-puffer demonstration | `128 x 100` |

The same thread contains a three-spaceship `B024/S023H` collection in
`99 x 99`; it is B0 and belongs in the strobing pool.

Standard Generations `B2/S1/C3` has exact multistate phases:

| Candidate | Initial box |
| --- | ---: |
| p999 oscillator | `18 x 18` |
| `22c/158` ship | `6 x 9` |
| 172-generation four-cell methuselah | `5 x 3` |
| p999-producing puffer | `131 x 95` |

Sources: [outer-totalistic hexagonal spaceship thread](https://conwaylife.com/forums/viewtopic.php?p=162954)
and [Hexagonal Generations thread](https://conwaylife.com/forums/viewtopic.php?f=11&t=1319).

### Range-2 Cross 8

For `R2,C2,S0-3,B0,2-4,N+`, CAViewer supplies `OSC_1-6` and `SHIP_1`:
six oscillators from `1 x 1` through `23 x 23`, including a rotating p264,
and a `5 x 5` `c/34` orthogonal ship. All are Brush-sized, but this is a B0
rule and background semantics must be verified.

Source: [CAViewer R2 Cross collection](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad/rules/HROT/R2%2CC2%2CS0-3%2CB0%2C2-4%2CN%2B).

### Range-2 Far Corners 8

For `R2,C2,S2-3,B3,N@891891`, exact forum RLEs include:

- `c/3` orthogonal ship, `9 x 8`.
- `4c/6` orthogonal ship, `8 x 6`.
- Several `c/2` orthogonal ships in the same discovery post.

Source: [ConwayLife HROT/NW discovery posts](https://conwaylife.com/forums/search.php?author_id=2299&sr=posts).

### Pattern gaps in other new neighborhoods

No primary, import-ready range-2 outer-totalistic object collection was found
for Circular 20, Saltire 8, Star 16, aligned-checkerboard 12, Knight 8, or Hash
16. Hash has a documented named rule, but only behavior-level evidence in the
sources inspected. These modes should initially fall back to procedural seeds
unless a later search locates exact phases.

## Deliberate Size and Topology Exclusions

| Pattern | Complete rule | Initial box | Reason excluded |
| --- | --- | ---: | --- |
| Golly unidimensional ship collection | `B026/S1/C2` | `9199 x 302` | Width exceeds 2048; split into individual ships before reconsidering |
| Flying Rule 110 simulator | `B2/S0/C2` | `4261 x 3935` | Both dimensions exceed target |
| One-cell-thick Life quadratic growth | `B3/S23/C2` | `2596 x 1` | Width exceeds target |
| Life slide breeder | `B3/S23/C2` | `2393 x 4182` | Both dimensions exceed target |
| Life switch-engine ping-pong | `B3/S23/C2` | `210515 x 183739` | Far beyond target |
| Ice-nine three-cell seed | `B25678/S5678/C2` | `3 x 2` on `20 x 20` torus | Compact, but documented behavior depends on a toroidal grid |

Large patterns can be reconsidered only if a smaller equivalent phase or a
meaningful sub-pattern is sourced. Cropping an RLE without proof generally
changes the object.

## Catalogue Promotion Checklist

1. Match exact neighborhood, B set, S set, and C before exposing a pattern.
2. Preserve every source state in Generations RLEs.
3. Record initial width and height after trimming dead margins.
4. Verify period/displacement or growth class under matching rule semantics,
   then confirm the promoted phase in the app's actual engine.
5. Test all offered rotations/reflections; hexagonal transforms are not square
   D4 transforms.
6. Mark torus-dependent and B0-background-dependent patterns explicitly.
7. Keep full collections as Seed/Showcase entries; extract individual objects
   as Brush entries only when their boundaries and phases are known.
