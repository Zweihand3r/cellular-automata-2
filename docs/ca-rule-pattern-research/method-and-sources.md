# Method and Sources

## Scope

Included:

- Two-dimensional, range-1 and range-2 cellular automata.
- Two-state outer-totalistic rules.
- Standard Generations rules in which only the live state counts as a neighbor
  and a failed survivor passes through refractory states before becoming empty.
- Documented square-grid neighborhoods and native hexagonal neighborhoods.
- Finite patterns whose initial bounding box is at most 2048 cells in each
  dimension.

Excluded from the main recommendations:

- Isotropic non-totalistic transitions, MAP rules, weighted counts, state
  weights, reverse Generations, Extended Generations, and rules in which dying
  states revive or contribute to neighbor counts.
- Range greater than two, even when a famous rule could be numerically scaled
  down. A scaled rule is a different automaton.
- Alternating, Margolus/block, triangular-grid, and directional rules. These
  are noted only when they clarify the boundary of the neighborhood survey.
- Infinite agars and patterns whose only available source file exceeds the 2K
  initial-bounding-box limit.

## Evidence Labels

- **Exact object**: a public RLE/MCell phase specifies the exact neighborhood,
  rule, state count, and finite pattern.
- **Exact collection**: a public source contains several exact objects under
  the same complete rule.
- **Authored seed**: a source-distributed starting configuration exists, but it
  is not presented as a finite periodic/translating object.
- **Behavior only**: the source documents a rule's behavior or an object but no
  import-ready pattern was located.
- **Secondary**: the exact rule is reported outside the primary software,
  repository, wiki, or discovery discussion. This is enough for a research
  lead, not enough to claim a canonical preset.

The words *glider*, *spaceship*, *oscillator*, *gun*, *puffer*, *rake*,
*replicator*, and *breeder* are used only when the source identifies that
behavior. Generic MCell demonstrations are called authored seeds.

## Notation

Project notation is `B/S/C`. Golly's older Generations and MCell files commonly
write `S/B/C`; those fields are reversed when shown in these documents. HROT
notation is retained when the neighborhood must be explicit, for example
`R2,C5,S2-3,B3,8,NB`.

`C0` and `C1` in LtL sources mean two states. These documents normalize them to
`C2`. LtL rules that include the middle cell in their count are converted to
outer-totalistic survival counts only where the conversion is exact. For
range-1 von Neumann Gnarl, the centered-count LtL form
`R1,C0,M1,S1..1,B1..1,NN` and Golly's outer-count HROT form
`R1,C2,S0,B1,NN` are equivalent; both normalize to `B1/S0/C2`.

## Repository Snapshots

The file inventories and dimensions in this research were checked against
these exact revisions. The LifeWiki mirror is used only where a small Conway
phase was not available as a standalone file or literal in the selected Golly
sources.

| Corpus | Revision | Relevant material |
| --- | --- | --- |
| [Golly mirror](https://github.com/AlephAlpha/golly/tree/34de86c7ae41b9d82badb6fba6517418ea79dc05) | `34de86c7ae41b9d82badb6fba6517418ea79dc05` | `Patterns/Life`, `Patterns/Life-Like`, `Patterns/Generations`, `gollybase/ltlalgo.cpp` |
| [MCell webapp](https://github.com/MiDevel/mcell-webapp/tree/c06c27d62ccf8044fde41002aa0732bf4738f008) | `c06c27d62ccf8044fde41002aa0732bf4738f008` | `data/rules.txt`, `data/patterns/Life`, `data/patterns/Generations`, `data/patterns/Weighted Life` |
| [CAViewer](https://github.com/jedlimlx/Cellular-Automaton-Viewer/tree/3b735a092181ca577142659dfa863fa3dc6344ad) | `3b735a092181ca577142659dfa863fa3dc6344ad` | `rules/HROT`, `rules/HROT Generations`, neighborhood support docs |
| [LifeWiki pattern mirror](https://github.com/thomasdunn/cellular-automata-patterns/tree/da960825fd04aab401d040912d01ce1029172b18) | `da960825fd04aab401d040912d01ce1029172b18` | Pinned standalone RLEs for Toad, Diehard, and Gosper glider gun |

All four repository heads were checked again on 2026-09-06 and still matched
the revisions above. The later catalogue-expansion pass therefore reuses the
same pins rather than silently mixing corpus dates.

## Primary References

- [Golly Larger than Life help](https://golly.sourceforge.io/Help/Algorithms/Larger_than_Life.html): canonical neighborhood names, HROT/LtL notation,
  custom-mask encoding, state semantics, and B0 caveats.
- [Golly Generations help](https://golly.sourceforge.io/Help/Algorithms/Generations.html): standard Generations semantics and Moore/von Neumann/hexagonal
  notation.
- [LifeWiki neighborhood overview](https://conwaylife.com/wiki/Neighbourhood): neighborhood definitions and low-range equivalences.
- [LifeWiki HROT overview](https://conwaylife.com/wiki/Higher-range_outer-totalistic): HROT family definition and simulator support.
- [LifeWiki Larger than Life](https://conwaylife.com/wiki/LTL): exact named HROT rules including Marine and Hash.
- [LifeWiki Life-like rule list](https://conwaylife.com/wiki/List_of_Life-like_rules): current Moore-8 names, rules, and behavior notes.
- [LifeWiki Generations](https://conwaylife.com/wiki/Generations): family definition and terminology.
- [CAViewer sample rules](https://jedlimlx.github.io/Cellular-Automaton-Viewer/wiki/Sample-Rules.html): exact range-2 rule descriptions linked to its RLE collections.
- [MCell rule data](https://github.com/MiDevel/mcell-webapp/blob/c06c27d62ccf8044fde41002aa0732bf4738f008/data/rules.txt): legacy names, rules, descriptions, and weighted-neighborhood definitions.
- [Ulam-Warburton growth paper](https://arxiv.org/abs/1901.10565): Ulam-Warburton automaton background.

The [illustrated Larger-than-Life survey](https://habr.com/en/articles/722800/)
is used only as a secondary source for Pigs; it is not treated as a primary
pattern archive.

Discovery-thread links are kept beside the affected rule or pattern in the
other documents because a generic forum index is not enough to support a
specific object claim.

## Licensing and Attribution Boundary

Technical validation does not make a source-derived payload
redistribution-cleared. The pinned Golly repository declares
GPL-2.0-or-later, but its pattern files do not independently settle the status
of every contributed mathematical configuration. Preserve repository notices
and embedded author, discoverer, and arranger credits, and review scope before
shipping extracted coordinates.

The pinned LifeWiki mirror declares ISC in `package.json`, contains no license
file at that revision, and identifies its files as an upstream archive
snapshot. Confirm that the declaration covers any selected upstream file and
retain both mirror and pattern-level provenance before redistribution.

MCell is used in this research for source and format evidence. Its pinned
license is MIT with an additional requirement for visible attribution to
Mirek Wojtowicz and `https://mcell.ca` in both UI and documentation when its
material is used. Pattern-level credit and corpus-level rights are separate
obligations; neither should be inferred from the other.

## Checks Performed

- Loaded the project's 2026-08-12 exported catalog and counted 155 entries.
- Grouped entries by complete neighborhood, birth set, survival set, and state
  count: zero exact duplicate configurations were found.
- Checked every neighbor count against the current neighborhood maximum.
- Compared current Moore-8 names and rules with the current LifeWiki list and
  MCell lexicon.
- Compared every current Moore-8 Generations rule with Golly/MCell notation.
- Verified range-2 RLE headers against the preset's exact complete rule. Three
  CAViewer oscillator files in the `B3,9/S2/C2` directory actually use
  `S2,8`; they are explicitly excluded from that preset's pattern set.
- Read RLE headers for initial dimensions and rejected patterns with either
  dimension above 2048.

The broad candidate catalog was source-verified rather than exhaustively
re-simulated. The first curated selection was independently parsed and checked
for payload bounds, symbols, hashes, rule behavior, and square D4 transforms.
Future promotions should repeat those checks with matching standard rule
semantics, then run through the app's GPU engine under the chosen finite
boundary conditions.
