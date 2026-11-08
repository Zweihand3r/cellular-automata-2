# Neighborhoods and Rules

This document covers candidate neighborhoods and rules not already represented
correctly in the 2026-08-12 audited catalog snapshot. The complete snapshot is
in [Existing preset audit](existing-preset-audit.md).

## Audited Baseline

| Project mode | HROT neighborhood | Range | Neighbors |
| --- | --- | ---: | ---: |
| Moore 8 | `NM` or omitted | 1 | 8 |
| von Neumann 4 | `NN` | 1 | 4 |
| Moore 24 | `NM` | 2 | 24 |
| von Neumann 12 | `NN` | 2 | 12 |

The audited custom mode can select any subset of the range-2 Moore box, but a
documented fixed neighborhood still deserves its own identity when its rule
and pattern literature depends on that exact mask.

## Standard Range-1/Range-2 Neighborhood Survey

Golly's HROT implementation is the reference definition. Coordinates below
are offsets from the center; `(0, 0)` is excluded. At range two all offsets are
inside `[-2, 2] x [-2, 2]`.

| Neighborhood | Code | R2 count | Exact R2 predicate or shape | Assessment |
| --- | --- | ---: | --- | --- |
| Moore | `NM` | 24 | `max(abs(dx), abs(dy)) <= 2` | Already supported |
| von Neumann | `NN` | 12 | `abs(dx) + abs(dy) <= 2` | Already supported |
| Circular | `NC` | 20 | `dx^2 + dy^2 <= 6` | Standard; weak exact pattern corpus |
| Euclidean/L2 | `N2` | 12 | `dx^2 + dy^2 <= 4` | Exact duplicate of R2 von Neumann |
| Cross | `N+` | 8 | four axial rays of length 2 | Standard; compact B0 object corpus |
| Saltire | `NX` | 8 | four diagonal rays of length 2 | Standard; weak exact pattern corpus |
| Star | `N*` | 16 | union of Cross and Saltire | Standard; weak exact pattern corpus |
| Hash | `N#` | 16 | rows `dy = +/-1` plus columns `dx = +/-1` | Standard; one named exact rule |
| Checkerboard | `NB` | 12 | `(dx + dy)` odd | Strongest new rule/object corpus |
| Aligned checkerboard | `ND` | 12 | `(dx + dy)` even | Standard; weak exact pattern corpus |
| Hexagonal | `NH` | 18 | `max(abs(dx), abs(dy), abs(dx - dy)) <= 2` | Strong rule/object corpus; hex topology |

The R2 checkerboard mask is the four orthogonal range-1 cells plus the eight
knight-move cells. The aligned mask is its complement within the 24-cell Moore
box: the four range-1 diagonals, four distance-2 axial cells, and four far
corners.

The R2 hash mask is the union of the two five-cell rows immediately above and
below the center and the two five-cell columns immediately left and right of
the center, with overlaps counted once.

### Low-range equivalences

Several standard names collapse to the same offsets and should not create
duplicate rule catalogs:

| Range | Equivalent masks |
| ---: | --- |
| 1 | Cross = von Neumann = Euclidean = checkerboard |
| 1 | Moore = circular = star = hash |
| 1 | Saltire = aligned checkerboard |
| 1 | Hexagonal = asterisk on a hexagonal grid |
| 2 | Euclidean = von Neumann |

Range-1 Saltire is not the same cell stencil as von Neumann, but its diagonal
neighbor graph decomposes into two parity sublattices that are each
lattice-isomorphic to von Neumann. It is best treated as an optional visual
mode rather than a second copy of the same rule catalog.

### Hexagonal topology caveat

Golly stores hexagonal patterns in square-array coordinates by omitting the NE
and SW Moore corners. That representation is exact for simulation, but the
native geometry has sixfold symmetry. Rotation, reflection, preview bounds,
and visual presentation must follow hexagonal/axial geometry if patterns are
to retain their documented symmetries. A square-pixel presentation is possible
but visually shears the lattice.

## Recommended New Neighborhood Presets

### 1. Range-2 Checkerboard 12

| Name | Rule | Evidence | Recommendation |
| --- | --- | --- | --- |
| Checkerboard Pedestrian Life | `B3,8/S2-3/C5`, `R2 ... NB` | CAViewer exact collection: 8 ships, 5 oscillators, puffer, rake | First neighborhood/preset addition |

CAViewer's heading spells the name correctly; one older path/description uses
"Pedestrain." Use **Checkerboard Pedestrian Life**. Do not import the reverse-
Generations rule `R2,B3,S2-3,8,G0-1-1,NB`; it is not standard Generations.

Source: [CAViewer rule collection](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad/rules/HROT%20Generations/R2%2CC5%2CS2-3%2CB3%2C8%2CNB).

### 2. Hexagonal 6 and Hexagonal 18

| Range | Name | Rule | Evidence | Recommendation |
| ---: | --- | --- | --- | --- |
| 1 | HighHexLife | `B25/S34/C2` with `H` | Many documented ships and puffers; compact RLE phases | Primary hex C2 preset |
| 1 | Hex B2/S1/C3 | `B2/S1/C3` with `H` | p4, p999, `22c/158` ship, puffers | Primary hex Generations preset |
| 1 | B024/S023H | `B024/S023/C2` with `H` | Three ships in a `99 x 99` collection | B0/strobing secondary pool |
| 2 | notation-first | `R2,C2,S5-8,12,16-18,B6,16-18,NH` | CAViewer: 9 oscillator phases and 2 ships | Primary R2 hex preset |

Sources: [HighHexLife and B024/S023H discovery thread](https://conwaylife.com/forums/viewtopic.php?p=162954),
[Hexagonal Generations thread](https://conwaylife.com/forums/viewtopic.php?f=11&t=1319), and
[CAViewer R2 hex collection](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad/rules/HROT/R2%2CC2%2CS5-8%2C12%2C16-18%2CB6%2C16-18%2CNH).

### 3. Range-2 Cross 8

| Name | Rule | Evidence | Recommendation |
| --- | --- | --- | --- |
| notation-first | `R2,C2,S0-3,B0,2-4,N+` | CAViewer: six oscillators and a `c/34` ship, all at most `23 x 23` | Add only to a B0/strobing pool |
| CrossLife | `R2,C2,S3-4,6,B0-7,N+` | Community discovery with a compact `c/4` ship | Research follow-up; B0 warning |

Sources: [CAViewer cross collection](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad/rules/HROT/R2%2CC2%2CS0-3%2CB0%2C2-4%2CN%2B)
and [CrossLife forum result](https://conwaylife.com/forums/search.php?author_id=2299&sr=posts).

Both documented candidates contain B0. On a finite background they invert or
strobe the empty field; they should not enter calm/default randomization.

### 4. Range-2 Hash 16

| Name | Rule | Evidence | Recommendation |
| --- | --- | --- | --- |
| Hash | `R2,C2,S4-6,B5-6,N#` | Named chaotic rule in LifeWiki/LtL | Add as the initial exact preset; pattern search remains open |

Source: [LifeWiki Larger than Life examples](https://conwaylife.com/wiki/LTL).

### 5. Other Standard Masks

Circular 20, Saltire 8, Star 16, and aligned-checkerboard 12 are established
named HROT neighborhoods and are reasonable completeness additions. This pass
did not find an exact, primary-source, finite-object collection strong enough
to recommend a default rule preset for any of them. Secondary articles show
decorative examples, especially for Star and Circular, but those are better
treated as search leads than canonical presets.

## Documented Custom/Adjacent Neighborhoods

| Neighborhood | R2 cells | Status | Useful exact rule |
| --- | ---: | --- | --- |
| Far Corners | 8 | D4-symmetric custom/INT neighborhood; Golly's `N@891891` example mask | `R2,C2,S2-3,B3,N@891891` has compact `c/3`, `4c/6`, and `c/2` ships |
| Knight | 8 | D4-symmetric chess-knight mask; established in CAViewer INT tooling | No strong outer-totalistic preset corpus found |
| Marine mask | custom | Exact named R2 rule, but the mask is asymmetric | `R2,C2,S4,6-9,B6-8,N@03ddef`; appendix only |

Sources: [Golly custom-mask documentation](https://golly.sourceforge.io/Help/Algorithms/Larger_than_Life.html),
[Far Corners discoveries](https://conwaylife.com/forums/search.php?author_id=2299&sr=posts),
[CAViewer neighborhood support](https://jedlimlx.github.io/Cellular-Automaton-Viewer/), and
[LifeWiki Marine](https://conwaylife.com/wiki/OCA%3AMarine).

Far Corners is the strongest custom addition because the complete rule has
import-ready compact ships. It should still be labeled as a custom-mask mode,
not presented as one of Golly's core named HROT masks.

Native hex-grid Asterisk (`NA`) and Tripod (`N3`) neighborhoods and the
alternating triangular-grid neighborhood (`NL`) are documented by Golly but
are not square-lattice D4 modes. R2 Asterisk has 12 neighbors and R2 Tripod has
6. They belong in a topology appendix until the instrument intentionally
supports those geometries.

Golly also supports Weighted (`NW`) and Gaussian (`NG`) neighborhoods. Even
with two states, their transition totals are weighted sums rather than counts
of an unweighted set of neighbors, so they are outside this research scope.

## Moore-8 C2 Rules Absent From The Audited Baseline

At the audit date, the LifeWiki list contained the following exact rules absent
from the project baseline. Priority reflects research value, not a proposed UI order.

| Priority | Name | Rule | Reason to retain |
| --- | --- | --- | --- |
| High | HoneyFlock | `B38/S128/C2` | Missing named rule; also resolves current naming collision |
| High | DryFlock | `B37/S12/C2` | Missing named Flock relative |
| High | LowFlockDeath | `B368/S128/C2` | Missing named Flock/LowDeath relative |
| High | notation-first | `B368/S12578/C2` | Small `4c/13` replicator; guns and Rule 110 cells constructed |
| High | notation-first | `B2/S13/C2` | One of the few B2 rules with a replicator |
| High | notation-first | `B2/S2345/C2` | Barriers, single-use wires, and logic constructions |
| High | notation-first | `B3/S2/C2` | Small still lifes and common oscillators; listed as universal |
| High | notation-first | `B3678/S23/C2` | Black/white reversal of InverseLife |
| High | Solid islands grow amongst static | `B12678/S15678/C2` | Named exponential structured growth |
| High | notation-first | `B378/S2458/C2` | Exact `12 x 9` ship and `8 x 8` p7 source phases |
| High | notation-first | `B3578/S23/C2` | Shipped Golly `7 x 7` clean two-dimensional replicator |
| Medium | notation-first | `B35/S2467/C2` | Explicitly identified by LifeWiki as an interesting newer OT rule |
| Medium | notation-first | `B356/S23/C2` | Documented `18c/72` glide-symmetric puffer |
| Medium | notation-first | `B2/S23456/C2` | Computational B2/S2345 relative |
| Medium | notation-first | `B2/S2345678/C2` | Published computation-by-competing-patterns rule |
| Low/B0 | notation-first | `B017/S01/C2` | Golly has a `136 x 202` binary-counter/backrake-breeder gun; universal, but strobing |
| Low/B0 | notation-first | `B0124/S025/C2` | Shipped Golly `17 x 17` rake-rich construction |
| Low/B0 | notation-first | `B013568/S01/C2` | Shipped Golly `7 x 4` p168 knightship phase |
| Low/B0 | notation-first | `B013468/S023/C2` | Shipped Golly `90 x 28` rake/breeder/wickstretcher phase |
| Low/B0 | notation-first | `B01245/S01245/C2` | Documented spearhead-forming strobing rule |
| Low/B0 | notation-first | `B026/S1/C2` | Unidimensional ships; available Golly collection is `9199 x 302` and over the size limit |
| Low | notation-first | `B3/S2378/C2` | Current LifeWiki entry has little distinguishing documentation |

Two additional current-community leads are `B378/S2458` above and
`B35/S2467`; the former has much better immediately usable pattern evidence.

Sources: [LifeWiki Life-like rule list](https://conwaylife.com/wiki/List_of_Life-like_rules),
[Golly Life-Like patterns](https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05/Patterns/Life-Like),
[B378/S2458 discovery thread](https://conwaylife.com/forums/viewtopic.php?p=96710),
and [LifeWiki rule-finding tutorial](https://conwaylife.com/wiki/Tutorials/Finding_rules).

## Moore-8 Generations Rules Absent From The Audited Baseline

These five standard Generations rules were absent from the audited catalog and
had exact shipped Golly patterns. Later implementation does not change this baseline.

| Priority | Rule | Golly evidence | Initial size |
| --- | --- | --- | ---: |
| High | `B3/S23/C3` | two spaceship breeders; also a `2c/4` ship family | `1332 x 1903`, `1443 x 1705` |
| High | `B3456/S235678/C9` | period-8009 eight-output/four-barrel gun emitting `3c/13` ships | `17 x 17` |
| High | `B37/S3458/C4` | Sawfish puffer engine | `8 x 10` |
| Medium | `B1/S1/C5` | single-cell Flying Sierpinski; source also says C4 and C6 work | `1 x 1` |
| Medium | `B2/S34568/C10` | Unusual Ruler, a four-cell/block growth seed | `2 x 2` |

Source: [Golly Generations patterns](https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05/Patterns/Generations).

## Rules Not Promoted

- Factorio is a strong cross-neighborhood rule, but it is range 3.
- Bosco's Rule, Bugs/Bosco, Waffle, Majority, Majorly, Globe, Bugsmovie, and
  ModernArt use ranges 4-10. They must not be scaled into range 2 and retain
  their names.
- CAViewer's reverse Generations, Integer HROT, deficient rules, and Extended
  Generations examples do not match the project's standard state semantics.
- Weighted examples such as DuopletLife are interesting but are not unweighted
  outer-totalistic neighborhood presets.
