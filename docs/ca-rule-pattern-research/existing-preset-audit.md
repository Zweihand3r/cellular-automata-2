# Existing Preset Audit

## Inventory Result

This is a snapshot of the exported preset catalog inspected on 2026-08-12;
later rule or pattern catalogue work is outside this audit. The snapshot
contains 155 presets:

| Neighborhood | C2 | Generations | Total |
| --- | ---: | ---: | ---: |
| Moore 8 | 90 | 46 | 136 |
| von Neumann 4 | 5 | 3 | 8 |
| Moore 24 | 4 | 3 | 7 |
| von Neumann 12 | 2 | 2 | 4 |
| **Total** | **101** | **54** | **155** |

Grouping by complete `neighborhood + birth + survival + state count` found no
duplicate configurations. The IDs `replicator`, `fredkin`, and `gnarl` are each
used in both Moore-8 and von-Neumann-4, but the complete rules differ and the
catalog already scopes identity by neighborhood. That reuse is intentional,
not duplication.

## Corrections and Qualifications

### Definite correction

- Rename the current Moore-8 `B38/S238/C2` preset from **HoneyFlock** to
  **HoneyLife**.
- Add **HoneyFlock** only if the actual `B38/S128/C2` rule is added.

The current [LifeWiki Life-like list](https://conwaylife.com/wiki/List_of_Life-like_rules)
and Catagolue terminology agree on this split.

### Verified apparent anomalies

- Pictures, PicturesH, Cyclish, and Frost N are stored by MCell under its
  generic Weighted Life family, but their diagonal weights are all zero and
  their four orthogonal weights are all one. Their conversion to unweighted
  von Neumann is exact.
- Moore-8 Gnarl is `B1/S1/C2`; von-Neumann-4 Gnarl is `B1/S0/C2`. The latter is
  the exact outer-totalistic conversion of the LtL rule that includes the
  center in its survival count.
- `9:43 at Knight` is correctly `B34578/S237/C4` in the shipped Golly RLE.
- Brain 6 is correctly `B246/S6/C3` after converting MCell's `S/B/C` order.

### Range-2 evidence grades

| Current preset | Grade | Audit result |
| --- | --- | --- |
| Moore-24 active rule `B6-7,13-14,18-19,22/S4,6-7,22-24/C2` | Exact collection | CAViewer has 10 oscillator and 7 ship files under the exact rule |
| Minibugs `B7-8/S7-10/C2` | Community exact | Discovery thread documents photons and a `c/5` backrake; retain name |
| Pigs `B4/S10-19/C2` | Secondary exact | Exact rule/name found in a [secondary illustrated survey](https://habr.com/en/articles/722800/), not a primary object archive |
| Moore-24 `B4/S1/C2`, `B4/S3/C5`, `B4/S2,4/C5`, `B1,3,5,7,9/S8-24/C40` | Secondary experiments | Keep notation-first and do not describe as canonical named rules |
| VN-12 `B3/S2/C2` | Community exact | `4 x 4` ship and `231 x 169` 11-speed collection documented |
| VN-12 `B3,9/S2/C2` | Exact collection | CAViewer ships, puffer, and oscillators; three variant `S2,8` files must be excluded |
| VN-12 `B3,6,11/S3,5,10/C3` | Community exact | `9 x 12` replicator and `424 x 351` p184 gun/ship collection documented |
| VN-12 `B3-4,10/S2,5-9/C6` | Exact collection | CAViewer diehard, still life, and four ships under the exact rule |

The earlier research draft overstated the strength of some Moore-24 sources.
The rules are exact, but only the first active rule has a primary, downloadable
finite-object collection comparable to CAViewer's other catalogs.

## Audited Ledger — 2026-08-12

The tables below record every baseline entry after notation normalization. All
rule values match the cited LifeWiki, Golly, MCell, CAViewer, or community
source used for the catalog. The single name issue is marked inline.

### Moore 8, C2

| Name | Rule | Name | Rule |
| --- | --- | --- | --- |
| Conway's Life | `B3/S23/C2` | 2x2 | `B36/S125/C2` |
| 34 Life | `B34/S34/C2` | Amoeba | `B357/S1358/C2` |
| Anneal / Vote 4/5 | `B4678/S35678/C2` | AntiLife | `B0123478/S01234678/C2` |
| Assimilation | `B345/S4567/C2` | B25/S4 | `B25/S4/C2` |
| Bacteria | `B34/S456/C2` | Coagulations | `B378/S235678/C2` |
| Coral | `B3/S45678/C2` | Day & Night | `B3678/S34678/C2` |
| Diamoeba | `B35678/S5678/C2` | DotLife | `B3/S023/C2` |
| DryLife | `B37/S23/C2` | EightLife | `B3/S238/C2` |
| Flock | `B3/S12/C2` | Fredkin | `B1357/S02468/C2` |
| Gnarl | `B1/S1/C2` | Grounded Life | `B35/S23/C2` |
| HighLife | `B36/S23/C2` | Iceballs | `B25678/S5678/C2` |
| InverseLife | `B0123478/S34678/C2` | Life without Death | `B3/S012345678/C2` |
| Live Free or Die | `B2/S0/C2` | Long Life | `B345/S5/C2` |
| Majority / Vote | `B5678/S45678/C2` | Maze | `B3/S12345/C2` |
| Maze with Mice | `B37/S12345/C2` | Mazectric | `B3/S1234/C2` |
| Morley / Move | `B368/S245/C2` | Oscillators Rule | `B45/S1235/C2` |
| Pedestrian Life | `B38/S23/C2` | Pseudo Life | `B357/S238/C2` |
| Replicator | `B1357/S1357/C2` | Seeds | `B2/S/C2` |
| Serviettes | `B234/S/C2` | Stains | `B3678/S235678/C2` |
| Star Trek | `B3/S0248/C2` | Walled Cities | `B45678/S2345/C2` |
| H-trees | `B1/S012345678/C2` | Fuzz | `B1/S014567/C2` |
| Snakeskin | `B1/S134567/C2` | Corrosion of Conformity | `B3/S124/C2` |
| Shoots and Roots | `B3/S245678/C2` | Dance | `B34/S35/C2` |
| Blinkers | `B345/S2/C2` | Spiral and Polygonal Growth | `B34568/S15678/C2` |
| Gems | `B3457/S4568/C2` | Gems Minor | `B34578/S456/C2` |
| Land Rush | `B35/S234578/C2` | Eppstein | `B35/S236/C2` |
| Bugs | `B3567/S15678/C2` | Cheerios | `B35678/S34567/C2` |
| Holstein | `B35678/S4678/C2` | Geology | `B3578/S24678/C2` |
| Virus | `B36/S235/C2` | sqrt Replicator | `B36/S245/C2` |
| Castles | `B3678/S135678/C2` | Life SkyHigh | `B368/S236/C2` |
| LowDeath | `B368/S238/C2` | Mazectric with Mice | `B37/S1234/C2` |
| Electrified Maze | `B45/S12345/C2` | Rings 'n' Slugs | `B56/S14568/C2` |
| Feux | `B1358/S0247/C2` | Forrest of Ls | `B168/S236/C2` |
| Magnezones | `B3/S123678/C2` | SnowLife | `B3/S1237/C2` |
| EightFlock | `B3/S128/C2` | LowLife | `B3/S13/C2` |
| Lifeguard 2 | `B3/S4567/C2` | Never Happy | `B345/S0456/C2` |
| Land Rush 2 | `B36/S234578/C2` | HighFlock | `B36/S12/C2` |
| IronFlock | `B36/S128/C2` | IronLife | `B36/S238/C2` |
| Slow Blob | `B367/S125678/C2` | DrighLife | `B367/S23/C2` |
| 2x2 2 | `B3678/S1258/C2` | LowDeath without Death | `B368/S012345678/C2` |
| DryLife without Death | `B37/S012345678/C2` | Plow World | `B378/S012345678/C2` |
| Pedestrian Life without Death | `B38/S012345678/C2` | Pedestrian Flock | `B38/S12/C2` |
| **HoneyLife** (currently HoneyFlock) | `B38/S238/C2` | Lifeguard 1 | `B48/S234/C2` |
| Wickstretcher and the Parasites | `B01356/S012345/C2` | Oils | `B014/S2/C2` |
| Invertamaze | `B028/S0124/C2` | Neon Blobs | `B08/S4/C2` |

The final four entries (the final two rows) contain B0 rules. They are exact
but should remain outside default randomization because the empty background
strobes or inverts.

### Moore 8, Generations

| Name | Rule | Name | Rule |
| --- | --- | --- | --- |
| Brian's Brain | `B2/S/C3` | Star Wars | `B2/S345/C4` |
| Banners | `B3457/S2367/C5` | Cooties | `B2/S23/C8` |
| 9:43 at Knight | `B34578/S237/C4` | BelZhab | `B23/S23/C8` |
| BelZhab Sediment | `B23/S145678/C8` | Bloomerang | `B34678/S234/C24` |
| Bombers | `B24/S345/C25` | Brain 6 | `B246/S6/C3` |
| Burst | `B3468/S0235678/C9` | Burst II | `B3468/S235678/C9` |
| Caterpillars | `B378/S124567/C4` | Chenille | `B24567/S05678/C6` |
| Circuit Genesis | `B1234/S2345/C8` | Ebb & Flow | `B36/S012478/C18` |
| Ebb & Flow II | `B37/S012468/C18` | Faders | `B2/S2/C25` |
| Fireworks | `B13/S2/C21` | Flaming Starbows | `B23/S347/C8` |
| Frogs | `B34/S12/C3` | Frozen Spirals | `B23/S356/C6` |
| Glisserati | `B245678/S035678/C7` | Glissergy | `B245678/S035678/C5` |
| Incredible Machines | `B2/S345/C6` | Lava | `B45678/S12345/C8` |
| Lines | `B458/S012345/C3` | Living on the Edge | `B3/S345/C6` |
| Meteor Guns | `B3/S01245678/C8` | Nova | `B2478/S45678/C25` |
| OrthoGo | `B2/S3/C4` | Prairie on Fire | `B34/S345/C6` |
| RainZha | `B23/S2/C8` | Rake | `B2678/S3467/C6` |
| SediMental | `B25678/S45678/C4` | Snake | `B25/S03467/C6` |
| SoftFreeze | `B38/S13458/C6` | Spirals | `B234/S2/C5` |
| Sticks | `B2/S3456/C6` | Swirl | `B34/S23/C8` |
| ThrillGrill | `B34/S1234/C48` | Transers | `B26/S345/C5` |
| Transers II | `B26/S0345/C6` | Wanderers | `B34678/S345/C5` |
| Worms | `B25/S3467/C6` | Xtasy | `B2356/S1456/C16` |

All 46 rules have exact pattern provenance: 45 have corresponding MCell
pattern directories and `9:43 at Knight` has a shipped Golly RLE. This does not
mean every directory contains a small named object; some contain authored
demonstration seeds.

### von Neumann 4

| Name | Rule | Evidence |
| --- | --- | --- |
| Replicator | `B13/S13/C2` | Parity replicator |
| Fredkin | `B13/S024/C2` | Center-inclusive parity/Fredkin conversion |
| Gnarl | `B1/S0/C2` | Exact LtL conversion |
| Ulam-Warburton | `B1/S01234/C2` | Irreversible single-seed growth automaton |
| Pictures | `B234/S123/C2` | Exact zero-diagonal MCell weighting |
| Cyclish | `B123/S2/C7` | Exact zero-diagonal MCell weighting |
| Frost N | `B1/S/C25` | Exact zero-diagonal MCell weighting |
| PicturesH | `B234/S123/C9` | Exact zero-diagonal MCell weighting |

### Moore 24

| Name | Rule | Audit label |
| --- | --- | --- |
| Pigs | `B4/S10-19/C2` | Secondary named rule |
| Minibugs | `B7-8/S7-10/C2` | Community named rule |
| notation-first | `B6-7,13-14,18-19,22/S4,6-7,22-24/C2` | Exact CAViewer object collection |
| notation-first | `B4/S1/C2` | Secondary experiment |
| notation-first | `B4/S3/C5` | Secondary experiment |
| notation-first | `B4/S2,4/C5` | Secondary experiment |
| notation-first | `B1,3,5,7,9/S8-24/C40` | Secondary ornamental experiment |

### von Neumann 12

| Name | Rule | Audit label |
| --- | --- | --- |
| notation-first | `B3/S2/C2` | Community ship collection |
| notation-first | `B3,9/S2/C2` | Exact CAViewer object collection |
| notation-first | `B3,6,11/S3,5,10/C3` | Community replicator/gun collection |
| notation-first | `B3-4,10/S2,5-9/C6` | Exact CAViewer object collection |

## Audit Decision

Retain all current configurations. Correct HoneyLife's name, preserve
neighborhood-qualified identity for the three reused IDs, and keep the weakly
sourced Moore-24 experiments notation-first and out of any "canonical named"
tier. Candidate omissions are deliberately kept in
[Neighborhoods and rules](neighborhoods-and-rules.md) so this file remains an
audit of what exists rather than a second candidate list.
