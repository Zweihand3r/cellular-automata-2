# Rule Preset Research

Research date: 2026-08-09

Purpose: preserve candidate 2D outer-totalistic C2 and standard Generations
rules for the Shared Rule Randomizer And 2D Preset Catalog epic. This is a
research reference, not the final shipping list.

Project notation is `B/S/C`. MCell and older sources often write `S/B/C`; all
rules below have been converted. No rule is scaled to a different range or
neighborhood.

## Supported 2D Domains

| Project neighborhood | Standard notation | Maximum neighbors |
| --- | --- | ---: |
| von Neumann 4 | range-1 `V` / `NN` | 4 |
| Moore 8 | range-1 Moore | 8 |
| von Neumann 12 | range-2 `NN` | 12 |
| Moore 24 | range-2 `NM` | 24 |

The engine implements standard Generations semantics: only alive cells count
as neighbors, only empty cells can be born, and failed survivors pass through
`C - 2` refractory states before becoming empty.

## Source And Naming Policy

Use three provenance tiers:

1. **Catalogued** — established Golly, MCell, or LifeWiki name and exact rule.
2. **Community** — a stable name and exact rule documented in CA community
   material.
3. **Experiment** — an exact, interesting, documented rule without a stable
   name. Use notation as its name or an explicitly app-authored label.

Important sources:

- Golly Generations help:
  <https://golly.sourceforge.io/Help/Algorithms/Generations.html>
- Golly Larger-than-Life help:
  <https://golly.sourceforge.io/Help/Algorithms/Larger_than_Life.html>
- MCell family definitions:
  <https://mcell.ca/pages/families.html>
- MCell rule data:
  <https://github.com/MiDevel/mcell-webapp/blob/main/data/rules.txt>
- LifeWiki Life-like catalog:
  <https://conwaylife.com/wiki/List_of_Life-like_cellular_automata>
- LifeWiki Generations overview:
  <https://conwaylife.com/wiki/Generations>
- CAViewer HROT samples:
  <https://jedlimlx.github.io/Cellular-Automaton-Viewer/wiki/Sample-Rules.html>

## Research Summary

| Neighborhood | Named C2 additions | Named Generations additions | Assessment |
| --- | ---: | ---: | --- |
| Moore 8 | roughly 45–50 | 42 | Rich, well-documented catalog |
| von Neumann 4 | 5 | 3 | Small but legitimate catalog |
| Moore 24 | 2 | none confidently named | Add selected experiments |
| von Neumann 12 | none confidently named | none confidently named | Add selected experiments |

The imbalance is genuine. Moore-8 is the most studied domain; range-2 rules
are often documented only by notation, while most famous Larger-than-Life
rules use ranges other than two.

## Moore-8 Generations

The current app has Banners, Brian's Brain, Cooties, and Star Wars. MCell
provides 41 additional exact names; LifeWiki adds `9:43 at Knight`.

| Name | Rule | Documented character |
| --- | --- | --- |
| 9:43 at Knight | `B34578/S237/C4` | stable |
| BelZhab | `B23/S23/C8` | exploding |
| BelZhab Sediment | `B23/S145678/C8` | exploding |
| Bloomerang | `B34678/S234/C24` | expanding |
| Bombers | `B24/S345/C25` | chaotic |
| Brain 6 | `B246/S6/C3` | chaotic |
| Burst | `B3468/S0235678/C9` | chaotic |
| Burst II | `B3468/S235678/C9` | chaotic |
| Caterpillars | `B378/S124567/C4` | chaotic |
| Chenille | `B24567/S05678/C6` | exploding |
| Circuit Genesis | `B1234/S2345/C8` | expanding |
| Ebb & Flow | `B36/S012478/C18` | exploding |
| Ebb & Flow II | `B37/S012468/C18` | exploding |
| Faders | `B2/S2/C25` | exploding |
| Fireworks | `B13/S2/C21` | exploding |
| Flaming Starbows | `B23/S347/C8` | exploding |
| Frogs | `B34/S12/C3` | chaotic |
| Frozen Spirals | `B23/S356/C6` | chaotic |
| Glisserati | `B245678/S035678/C7` | chaotic |
| Glissergy | `B245678/S035678/C5` | chaotic |
| Incredible Machines | `B2/S345/C6` | exploding |
| Lava | `B45678/S12345/C8` | expanding |
| Lines | `B458/S012345/C3` | stable |
| Living on the Edge | `B3/S345/C6` | chaotic |
| Meteor Guns | `B3/S01245678/C8` | expanding |
| Nova | `B2478/S45678/C25` | expanding |
| OrthoGo | `B2/S3/C4` | exploding |
| Prairie on Fire | `B34/S345/C6` | exploding |
| RainZha | `B23/S2/C8` | exploding |
| Rake | `B2678/S3467/C6` | exploding |
| SediMental | `B25678/S45678/C4` | exploding |
| Snake | `B25/S03467/C6` | exploding |
| SoftFreeze | `B38/S13458/C6` | chaotic |
| Spirals | `B234/S2/C5` | exploding |
| Sticks | `B2/S3456/C6` | exploding |
| Swirl | `B34/S23/C8` | chaotic |
| ThrillGrill | `B34/S1234/C48` | chaotic |
| Transers | `B26/S345/C5` | exploding |
| Transers II | `B26/S0345/C6` | exploding |
| Wanderers | `B34678/S345/C5` | exploding |
| Worms | `B25/S3467/C6` | exploding |
| Xtasy | `B2356/S1456/C16` | exploding |

All are strong catalog candidates. Apply their authored `C`; do not preserve a
previous unrelated state count.

## Moore-8 C2

The existing catalog already covers many classics. The following are exact
named additions worth considering; the first group is the recommended initial
curation.

### Priority Candidates

| Name | Rule | Distinguishing behavior |
| --- | --- | --- |
| H-trees | `B1/S012345678/C2` | branching growth |
| Fuzz | `B1/S014567/C2` | solid expanding textures |
| Snakeskin | `B1/S134567/C2` | serpentine growth |
| Corrosion of Conformity | `B3/S124/C2` | slow maze-like corrosion |
| Shoots and Roots | `B3/S245678/C2` | ordered and explosive growth |
| Dance | `B34/S35/C2` | sparse activity |
| Blinkers | `B345/S2/C2` | oscillator-heavy |
| Spiral and Polygonal Growth | `B34568/S15678/C2` | polygon growth |
| Gems | `B3457/S4568/C2` | high-period objects |
| Gems Minor | `B34578/S456/C2` | high-period objects |
| Land Rush | `B35/S234578/C2` | organized expanding fields |
| Eppstein | `B35/S236/C2` | explosive |
| Bugs | `B3567/S15678/C2` | dense spaceships |
| Cheerios | `B35678/S34567/C2` | ring-like debris |
| Holstein | `B35678/S4678/C2` | self-complementary, many ships |
| Geology | `B3578/S24678/C2` | eroding continents |
| Virus | `B36/S235/C2` | blinkers and puffers |
| sqrt Replicator | `B36/S245/C2` | replicator behavior |
| Castles | `B3678/S135678/C2` | castle-like stable growth |
| Life SkyHigh | `B368/S236/C2` | HighLife relative |
| LowDeath | `B368/S238/C2` | HighLife replicator relative |
| Mazectric with Mice | `B37/S1234/C2` | maze with moving activity |
| Electrified Maze | `B45/S12345/C2` | active maze |
| Rings 'n' Slugs | `B56/S14568/C2` | characteristic settling forms |

### Additional Named Candidates

`Feux B1358/S0247`, `Forrest of Ls B168/S236`,
`Magnezones B3/S123678`, `SnowLife B3/S1237`, `EightFlock B3/S128`,
`LowLife B3/S13`, `Lifeguard 2 B3/S4567`, `Never Happy B345/S0456`,
`Land Rush 2 B36/S234578`, `HighFlock B36/S12`, `IronFlock B36/S128`,
`IronLife B36/S238`, `Slow Blob B367/S125678`, `DrighLife B367/S23`,
`2x2 2 B3678/S1258`, `LowDeath without Death B368/S012345678`,
`DryLife without Death B37/S012345678`, `Plow World B378/S012345678`,
`Pedestrian Life without Death B38/S012345678`,
`Pedestrian Flock B38/S12`, `HoneyFlock B38/S238`, and
`Lifeguard 1 B48/S234`.

Append `/C2` when stored in project notation.

### Strobing Candidates

| Name | Rule |
| --- | --- |
| Wickstretcher and the Parasites | `B01356/S012345/C2` |
| Oils | `B014/S2/C2` |
| Invertamaze | `B028/S0124/C2` |
| Neon Blobs | `B08/S4/C2` |

Keep these outside default randomization. Invertamaze's source carries a
seizure warning, and all B0 rules can flash or invert a finite background.

## von Neumann-4

LifeWiki notes that range-1 von Neumann supports relatively few interesting
two-state outer-totalistic rules:
<https://conwaylife.com/wiki/Square_tiling#Range-1_cases>.

| Name | Rule | Tier / note |
| --- | --- | --- |
| Replicator | `B13/S13/C2` | catalogued parity rule |
| Fredkin | `B13/S024/C2` | catalogued parity variant |
| Gnarl | `B1/S0/C2` | exact LtL conversion with center count removed |
| Ulam-Warburton | `B1/S01234/C2` | named irreversible growth automaton |
| Pictures | `B234/S123/C2` | exact MCell weighted-rule normalization |
| Cyclish | `B123/S2/C7` | exact MCell normalization |
| Frost N | `B1/S/C25` | exact MCell normalization |
| PicturesH | `B234/S123/C9` | Pictures with history |

Parity reference:
<https://conwaylife.com/wiki/Parity_rule_replicator>. Ulam-Warburton reference:
<https://arxiv.org/abs/1901.10565>.

Names collide across neighborhoods. Moore-8 Gnarl is `B1/S1/C2`; native
von Neumann-4 Gnarl is `B1/S0/C2`. Preset identity and matching must therefore
include neighborhood.

## Moore-24

### Named Community Rules

| Name | Rule | Note |
| --- | --- | --- |
| Pigs | `B4/S10-19/C2` | native range-2 Moore rule |
| Minibugs | `B7-8/S7-10/C2` | photons and a documented backrake |

Minibugs discussion appears in the ConwayLife Larger-than-Life/HROT posts:
<https://conwaylife.com/forums/search.php?author_id=2299&sr=posts>.

### Documented Experiments

| Rule | Documented behavior |
| --- | --- |
| `B6-7,13-14,18-19,22/S4,6-7,22-24/C2` | active; common P38 and ships |
| `B4/S1/C2` | replicators and oscillators |
| `B4/S3/C5` | simple stable spaceships |
| `B4/S2,4/C5` | interesting random-soup evolution |
| `B1,3,5,7,9/S8-24/C40` | ornamental long-decay behavior |

Use notation-first names or clearly marked app labels. The first rule is from
the CAViewer sample catalog; the others are secondary-source candidates that
should receive a final verification pass before shipping.

## von Neumann-12

No stable historical names were found. These exact documented experiments are
the best current candidates:

| Rule | Documented behavior |
| --- | --- |
| `B3/S2/C2` | at least eleven spaceship speeds documented |
| `B3,9/S2/C2` | stable; ships, puffer, P8 shaker, sideways-eight still life |
| `B3,6,11/S3,5,10/C3` | replicator-based P184 gun and other objects |
| `B3-4,10/S2,5-9/C6` | explosive, Star-Wars-like, several fast ships |

The C3 replicator discussion is here:
<https://conwaylife.com/forums/viewtopic.php?f=11&t=6769>. Other candidates
are documented in the CAViewer sample catalog and ConwayLife HROT discussions.

## Softology Findings

Visions of Chaos implements compatible survival/birth/state-count behavior and
has a built-in preset list, but no complete public machine-readable list was
found:

- Tutorial: <https://softology.pro/tutorials/ca2d/ca2d.htm>
- Android preset description: <https://softology.pro/android/voc_android.htm>
- Revision history: <https://softology.pro/vocrev.htm>

Video-only leads include `Black Oil B4/S23467/C2` and
`Fire Balls B2/S3467/C4`. Do not ship them without verification in a current
Visions of Chaos build: the same video material appears to contain a Conway
notation error, and the revision history records an older Generations survival
logic fix.

Softology also contains cyclic, weighted, indexed totalistic, rule-table,
history-dependent, and other CA families that are not interchangeable with the
project's current standard `B/S/C` model.

## Exclusions

- Do not scale named Larger-than-Life rules to range two. Examples include
  Bosco/Bugs at range 5, Majority at range 4, Waffle and Majorly at range 7,
  Globe at range 8, and Bugsmovie/ModernArt at range 10.
- Exclude custom, weighted, checkerboard, cross, hexagonal, and other
  unsupported neighborhoods even when their rules have names.
- Exclude reverse Generations and rules whose refractory states can revive or
  contribute to neighbor counts; they do not match the engine contract.
- Do not turn pattern names into rule names.
- Do not transfer behavior tags when changing neighborhood or `C`; behavior
  belongs to the complete rule configuration and typical seed context.

## Implementation Notes

- Curated randomization must apply exact neighborhood and `B/S/C`.
- Choose neighborhood before preset so a large Moore-8 catalog does not bias
  neighborhood selection.
- Keep risky/strobing rules out of the default curated pool.
- A mutated preset becomes Custom and may say “based on” its anchor; it must
  not retain the anchor's documented name.
- Group the library by active neighborhood and Binary/Generations. Matching must
  include neighborhood, birth, survival, and state count.
- The 3D catalog is out of scope for expansion in this epic.
