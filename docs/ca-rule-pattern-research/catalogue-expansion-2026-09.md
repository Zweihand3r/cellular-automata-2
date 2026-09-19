# Pattern Catalogue Expansion, September 2026

This records a research and curation pass produced against the first 26
runtime patterns. Candidate status is tracked independently from later runtime
promotion, and no technically valid source phase is treated as
redistribution-cleared.

The pass is deliberately biased toward motion and change: spaceships,
oscillators, guns, puffers, rakes, methuselahs, replicators, breeders, and
other unbounded-growth constructions. No new still-life entry is recommended
in the main queue. The existing still-life baseline is sufficient until a
functional use such as eaters or reflectors justifies a separate collection.

## Result

The main technical queue contains **191 new source phases or curated source
collections** for rules already present in the application:

| Source group | Candidates | Brush | Seed | Showcase |
| --- | ---: | ---: | ---: | ---: |
| Compact individual Conway objects from the pinned LifeWiki mirror | 55 | 49 | 6 | 0 |
| Dynamic Conway phases and collections from Golly | 104 | 15 | 46 | 43 |
| Current-rule Life-like and Generations phases from Golly | 32 | 15 | 11 | 6 |
| **Total** | **191** | **79** | **63** | **49** |

### Runtime implementation status

As of 2026-09-19, the runtime catalogue contains 138 patterns: the original 26
plus 112 promoted from this audit. The promoted set comprises:

- All 55 compact individual Conway objects from the pinned LifeWiki mirror.
- All 15 Brush-sized current-rule non-Conway Golly phases.
- Five additional dynamic Conway entries: p90 rake factory, Quartermax,
  Spacefiller, Period-52 glider gun, and Vacuum cleaner.
- Seven additional current-rule entries: Fireworks, Lines, SediMental, Snake
  square oscillators, Steeplechase, Day & Night gun/anti-gun, and Spiral
  growth.
- A further 30-pattern manageable-object pass: 12 Conway methuselahs, Die 658,
  five breeders, four Conway guns, five puffers, the Pedestrian Life oblique
  rake gun, Caterpillars, and Lava.

This leaves 79 candidates in the main technical queue: 72 dynamic Conway
phases or collections and 7 current-rule non-Conway phases. The 78 gated or
deferred phases remain separate from that count.

The runtime metadata lives in one typed catalogue definition file. As of
2026-09-19, all 138 normalized RLE payloads live in individual asset files and
are imported on demand when a preview, seed, brush, or snapshot first needs
one. Eager metadata keeps search, filtering, footprint checks, and catalogue
counts synchronous. Loaded payloads are checked against that metadata before
use and cached for the session.

The payloads were regenerated from the pinned source phases and checked for
exact source agreement, valid documented-rule state ranges, unique IDs,
square-D4 duplicates, transform integrity, and engine-mask conversion.
Pattern cards also warn when the transformed initial footprint exceeds the
active grid.

These are source phases, not necessarily 191 distinct mathematical objects.
Some Golly files are intentionally useful stamp collections containing many
objects, reactions, or constructions. A collection should remain a showcase
entry unless its component boundaries and canonical phases are independently
documented.

The broader audit contains another **78 gated or deferred phases**:

- 55 exact, current-rule range-2 objects from CAViewer, blocked from a shipping
  recommendation because no repository license declaration was found.
- 7 compact B0 Cross-8 objects from the same unlicensed corpus.
- 11 range-2 hexagonal objects, blocked by both the same rights question and
  the application's lack of native hexagonal topology.
- 4 Moore-8 B0 objects whose rules are not in the current preset catalogue.
- 1 failed-replicator curiosity retained only as a metadata reserve.

The complete generated audit therefore covers 269 candidates. All 269 source
phases parsed, stayed within their declared bounds, and fit the 2048-cell
per-dimension screen criterion. This count excludes a duplicate found during
review, not merely a duplicate filename.

## Why This Is Not an Archive Dump

The pinned LifeWiki mirror alone contains 2,378 parseable Conway RLE files.
Its cumulative size counts are 1,638 Brush-sized, 2,292 Seed-sized, and 2,352
Showcase-sized; only 26 exceed the 2K limit. Raw size therefore provides almost
no useful curation by itself.

The main queue instead applies these filters:

- Prefer a named, documented behavior over a visually arbitrary seed.
- Prefer moving, periodic, emitting, replicating, or sustained-growth behavior.
- Keep a few historically or visually strong large constructions, but do not
  equate engineering complexity with instrument value.
- Retain one source collection when it offers a coherent visual survey; do not
  split it without documented component phases.
- Reject exact and square-D4-equivalent duplicates of the runtime 26.
- Keep B0, torus-dependent, unsupported-topology, and rights-unclear material
  in visibly separate queues.
- Treat the 2048 limit as an initial bounding-box limit. It is not a promise
  that a gun, puffer, breeder, or unbounded-growth seed will remain on screen.

## Recommended Catalogue Waves

### 1. Compact kinetic objects

The first expansion wave should emphasize the 55 individual Conway objects
and the 15 Brush-sized non-Conway Golly phases. It gives the catalogue many
new motions and rhythms without making it feel like a library of giant
machines.

The compact Conway set contains:

| Behavior | Count | Representative examples |
| --- | ---: | --- |
| Oscillators | 16 | Clock, Figure eight, Kok's galaxy, Tumbler, Fumarole, Queen bee shuttle, Achim's p11, Phoenix 1 |
| Spaceships | 16 | Loafer, Copperhead, Weekender, Canada goose, Crab, Swan, Sir Robin, Dart, Dragon, Seal, Snail |
| Puffers, rakes, and unbounded-growth seeds | 15 | 10-cell infinite growth, block-laying switch engine, glider-producing switch engine, Pufferfish, Pufferfish rake, Space rake, three backrakes |
| Guns | 8 | Simkin glider gun, p46 gun, period-60 gun, period-90 gun, p184 gun, dueling-banjos p24 gun, LWSS gun, small p120 HWSS gun |

These files are compact enough to be useful as brushes in most cases, but
their recommended catalogue capability should still follow behavior. A gun or
unbounded-growth seed is a poor repeated-stroke brush even when its initial
box is small.

The most attractive compact non-Conway additions include the HighLife and
sqrt replicators, the p160,000,346 White Whale oscillator, the multistate
Perfect Spiral, the p8009 eight-output gun, the Brian's Brain puffer, and the
filled-square Snake oscillator family. Exact rules and source paths are in the
existing [Pattern catalog](pattern-catalog.md).

### 2. Emitters, growth, and breeders

This should be the catalogue's signature large-pattern wave. The selected
Golly material includes guns, puffers, rakes, switch-engine constructions,
number-theoretic growth, wickstretchers, and fifteen breeder-directory or
quadratic-growth phases.

Twelve of those fifteen are explicitly documented breeders; the other three
are closely related quadratic-growth or space-filling demonstrations:

| Source phase | Initial box | Source characterization |
| --- | ---: | --- |
| `20-cell-quadratic-growth.rle` | `97 x 33` | Small population quadratic-growth seed |
| `breeder.lif` | `749 x 338` | Gosper's classic original breeder |
| `c4-diag-switch-engines.rle` | `152 x 94` | Diagonal switch-engine breeder |
| `LWSS-breeder.rle` | `1640 x 619` | LWSS breeder |
| `p100-H-channel-breeder.rle` | `647 x 262` | c/2 Herschel-channel breeder |
| `p90-rake-factory.rle` | `288 x 129` | Stationary rake-factory breeder |
| `pi-blink-breeder1.rle` | `741 x 205` | Quadratic-growth breeder |
| `pi-blink-breeder2.rle` | `957 x 237` | Second pi/blinker breeder |
| `quartermax.rle` | `108 x 60` | Quarter-plane spacefiller |
| `rake-breeder.rle` | `398 x 405` | Type-MMM rake breeder |
| `spacefiller.rle` | `49 x 26` | Compact quadratic spacefiller |
| `switch-engine-breeder-MR.rle` | `221 x 173` | Block-based switch-engine breeder construction |
| `switch-engine-breeder.rle` | `85 x 164` | Switch-engine breeder |
| `b3-s23-g3-spaceship-breeder.rle` | `1332 x 1903` | `B3/S23/C3` spaceship breeder |
| `g3b3s23-breeder.rle` | `1443 x 1705` | Alternative `B3/S23/C3` breeder |

All fifteen fit the initial screen limit at 1 cell per pixel. The two
Generations breeders leave little margin on a 2K-tall grid and should be
treated as intentional showcase seeds, not general-purpose brushes.

### 3. Dynamic Conway showcase collection

After removing the implemented Acorn and classic puffer train, oversized
files, and static-only folders, the pinned Golly Life distribution contributes
104 useful phases or coherent collections:

| Source theme | Count |
| --- | ---: |
| Breeder and quadratic-growth directory | 13 |
| Guns | 12 |
| Methuselahs | 13 |
| Miscellaneous reactions and growth | 20 |
| Oscillator collections | 11 |
| Puffers and wickstretchers | 8 |
| Rakes | 8 |
| Spaceships and spaceship collections | 16 |
| Signal/growth demonstrations | 3 |

This group is valuable, but it should not be imported alphabetically. A good
curation order is:

1. Single named methuselahs, puffers, rakes, and guns.
2. Breeders and compact growth mechanisms.
3. Visually legible collections such as the diagonal and orthogonal spaceship
   surveys, billiard-table oscillators, and basic rakes.
4. Dense engineering showcases such as Cordership guns, freeze tags, signal
   loops, and large synthesis sheets.

The final group is legitimate source material but is less immediately useful
as a generative-art stamp. It should be admitted by visual review rather than
because it fits the screen.

### 4. Current-rule non-Conway phases

Golly supplies 32 new exact phases for current Moore-8 presets: 11 two-state
Life-like phases and 21 standard Generations phases. This is the strongest
route to rule diversity because it does not depend on generic procedural
seeds.

Highlights include:

- Day & Night's p400 gun/anti-gun.
- HighLife's c/18 replicator spaceship and c/98 spaceship/p1728 gun.
- DryLife's p480 rake gun and Pedestrian Life's oblique rake gun.
- Replicator and sqrt Replicator phases, Coral growth, and spiral/plow growth.
- The `9:43 at Knight` rake gun, Meteor Guns, Star Wars p20 Steeplechase,
  Brian's Brain puffer, Snake square oscillators, and the p8009 gun.

Ten of the 21 Generations phases actually contain refractory source states,
not just live `A` cells. Their state symbols must be preserved. The established
mapping remains source state `k -> app R = C - k` for `2 <= k <= C-1`, with
source state 1 mapped to live byte 255. This formula is only for standard
Generations semantics.

### 5. Range-2 objects after rights resolution

CAViewer has the best compact exact coverage for the application's current
range-2 presets. The technical set is unusually strong:

| Complete rule and neighborhood | Objects | Largest initial box |
| --- | --- | ---: |
| Moore-24 `B6-7,13-14,18-19,22/S4,6-7,22-24/C2` | 10 oscillators, 7 ships | `20 x 20` |
| von Neumann-12 `B3,9/S2/C2` | 9 oscillators, 8 ships, 1 puffer | `41 x 32` |
| Checkerboard-12 `B3,8/S2-3/C5` | 5 oscillators, 8 ships, 1 puffer, 1 rake | `45 x 13` puffer; `35 x 35` rake |
| von Neumann-12 `B3-4,10/S2,5-9/C6` | 1 diehard, 4 ships | `15 x 88` |

That is 55 current-rule entries: 54 Brush-sized and one Seed-sized. The
selection excludes the static `SL_1` phase because this pass favors dynamics.
It also continues to exclude `OSC_1-3` from the `B3,9/S2/C2` directory: their
own headers use `S2,8`, so they do not belong to that preset.

These should become a high-priority range-2 wave only after the redistribution
question is resolved. The pinned repository contains no `LICENSE`, `COPYING`,
or equivalent notice. Public readability is not permission to bundle the
files. The generic source names such as `OSC_4` and `SHIP_2` also need curated
display names based on the documented period or velocity and rule family.

The inspected CAViewer files also omit the usual RLE `!` terminator and use
extended-state `A` for a live cell even in C2 rules. They parsed consistently,
but their source text is not a drop-in runtime payload; any future promotion
must normalize the syntax and then repeat the phase hash and behavior checks.

### 6. Curated MCell Generations pack

The pinned MCell Generations corpus contains 579 `.mcl` files across 45
rule-family directories. A conservative filename screen finds 208 explicitly
labeled guns, ships, gliders, puffers, rakes, oscillators, emitters, or related
moving objects across fifteen rule families:

| Family | Dynamic-name matches | Family | Dynamic-name matches |
| --- | ---: | --- | ---: |
| Snake | 96 | Transers II | 24 |
| Star Wars | 18 | Burst II | 14 |
| Brain 6 | 12 | Rake | 12 |
| Brian's Brain | 11 | Burst | 6 |
| Ebb & Flow II | 5 | Worms | 3 |
| Wanderers | 2 | Chenille | 2 |
| Bombers | 1 | Meteor Guns | 1 |
| Sticks | 1 |  |  |

This is a reservoir, not a recommendation to import all 208. Snake in
particular has many numbered variants of closely related puffers and rake
puffers. A first MCell pack should target roughly 40-60 visually distinct
entries, favor one compact representative of each behavior before adding
variants.

Together with Golly's `9:43 at Knight` phase and the five later Golly-backed
Generations additions, those 45 directories provide at least one source phase
for every one of the 51 current Moore-8 Generations presets. MCell has a
clearer repository license than CAViewer, but its pinned license adds a visible
attribution requirement to Mirek Wojtowicz and `mcell.ca` in both UI and
documentation. Its `.mcl` source also needs format-aware conversion and
deduplication against Golly phases. Until those conditions are intentionally
accepted, this remains a separate candidate pack rather than part of the
191-entry main queue.

The directory name is not an exact rule key. The 45 directories contain 50
distinct `B/S/C` configurations: Sticks mixes C5 and C6 files, while Worms
mixes C6, C8, C9, C10, and C25. Only 45 of those configurations correspond to
current presets. A future MCell selection must trust each file's `#RULE` line,
not inherit the rule from its folder or display-family name.

## Deferred Pools

### B0

The four Golly Life-like B0 constructions are highly dynamic: a binary
counter/iterated-log gun, a rake-rich Mortality phase, a p168 knightship, and a
Waffle rake/breeder/wickstretcher. Their Moore-8 rules are not current presets.

The current Cross-8 B0 preset has six oscillators and a c/34 ship in CAViewer,
but those seven files inherit the CAViewer rights block. Even after clearance,
B0 patterns should remain out of calm/default randomization because the empty
background itself changes state.

### Hexagonal

The eleven compact range-2 hexagonal CAViewer objects remain good future
material: nine oscillators and two ships, all Brush-sized. They must wait for
native hexagonal topology and D6 transforms; treating their square-array file
coordinates as ordinary square D4 patterns would misrepresent the geometry.

### Community-only leads

The prior research also records exact forum phases for DotLife, Pedestrian
Life, `B378/S2458`, Minibugs, two von Neumann-12 rules, CrossLife, and Far
Corners. These remain useful follow-ups, but they should not be promoted from
a forum search result without a pinned post or attachment, complete credit,
and the same technical validation used for repository files.

## Validation and Duplicate Review

The generated inventory performed the following checks:

- Pinned every repository source path and raw URL to an exact commit.
- Parsed RLE, gzip-compressed RLE, and Life 1.05 source phases.
- Recomputed trimmed dimensions, occupied state symbols, cell counts, and
  normalized coordinate hashes.
- Checked occupied cells against declared bounds and the 2048-per-dimension
  limit.
- Compared exact normalized phases and canonical square-D4 transforms within
  the candidate set and against all 26 runtime patterns.
- Checked all 32 Golly non-Conway phases against the current Moore-8 rule
  catalogue after converting Golly's older `S/B/C` Generations notation.

One real duplicate was found and removed: the mirror's `puffer2.rle` phase is
square-D4-equivalent to the already implemented Classic puffer train. After
that removal, the 269 retained candidates have no same-rule exact or
square-D4-equivalent duplicates and no phase collision with the runtime 26.

This does not prove semantic uniqueness. Two different constructions can
represent the same named object at different phases, and a large collection
can contain objects that also appear individually. Future promotion should
preserve the distinction between phase equality, transformed phase equality,
and documented object identity.

## Source and Rights Snapshot

All four repository heads were rechecked on 2026-09-06 and still matched the
revisions used by the earlier research.

| Corpus | Pinned revision | Use in this pass | Rights conclusion |
| --- | --- | --- | --- |
| [Golly](https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05) | `34de86c7ae41b9d82badb6fba6517418ea79dc05` | 141 retained candidates across main, B0, and reserve queues | Repository is GPL-2.0-or-later; preserve notices and pattern credits, and review whether that scope covers each extracted phase |
| [LifeWiki pattern mirror](https://github.com/thomasdunn/cellular-automata-patterns/tree/da960825fd04aab401d040912d01ce1029172b18) | `da960825fd04aab401d040912d01ce1029172b18` | 55 compact Conway candidates | `package.json` says ISC, but the revision has no license file and describes an upstream archive; mirror and upstream scope require review |
| [CAViewer](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad) | `3b735a092181ca577142659dfa863fa3dc6344ad` | 73 range-2, B0, and hexagonal candidates | No repository license declaration found; do not bundle payloads without permission or a clarified license |
| [MCell webapp](https://github.com/MiDevel/mcell-webapp/tree/c06c27d62ccf8044fde41002aa0732bf4738f008) | `c06c27d62ccf8044fde41002aa0732bf4738f008` | 579-file Generations reservoir; 208 dynamic-name leads | MIT-style terms plus explicit visible attribution to Mirek Wojtowicz and `mcell.ca`; retain entry-level credits as well |

These are conservative engineering conclusions, not legal advice. No source-
derived payload in this document is declared redistribution-cleared.

## Recommendation

The 191-entry main queue is large enough to supply the bulk of the next
catalogue while remaining curated. Start with compact kinetic objects and the
current-rule non-Conway set, then add the breeder/growth wave and visually
reviewed Golly showcases. Treat the 55 CAViewer range-2 objects as a separate,
high-value release unlocked by rights clarification, and treat MCell as a
curated attributed pack rather than a 579-file bulk import.
