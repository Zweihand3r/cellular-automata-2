# Cellular Automata Rule and Pattern Research

Research date: 2026-08-12

Catalogue expansion pass: 2026-09-06

This directory is the research reference for expanding the instrument's 2D
neighborhood modes, rule presets, and fixed seed/brush patterns. It is limited
to two-state outer-totalistic rules and standard Generations rules with range-1
or range-2 neighborhoods. It is not an implementation specification.

## Conclusions

The catalog snapshot audited on 2026-08-12 contained 155 presets across four
neighborhoods. Its rule values were internally valid, with no duplicate
complete `neighborhood + B/S/C` configurations. One naming error should be
corrected: the audited `B38/S238/C2` entry is **HoneyLife**, not HoneyFlock.
The actual HoneyFlock rule is `B38/S128/C2` and was not in that snapshot.

The strongest neighborhood expansion is:

1. **Range-2 checkerboard 12**. It has an unusually strong exact pattern
   collection in `B3,8/S2-3/C5`: eight ships, five oscillators, a puffer, and a
   rake, all compact.
2. **Range-1 hexagonal 6 and range-2 hexagonal 18**. Both have documented
   spaceships and oscillators. Hexagonal geometry is a real topology choice,
   not merely another square-grid stencil.
3. **Range-2 cross 8**. A compact CAViewer collection exists, but its best
   documented rules use B0 and should be treated as strobing/risky.
4. **Range-2 hash 16**. It has a named exact rule, Hash, but no comparably good
   finite-object corpus was found.
5. **Circular 20, aligned-checkerboard 12, saltire 8, and star 16** are
   established Golly neighborhoods. They are legitimate mode-completeness
   additions, but the exact range-2 rule-and-pattern evidence found in this
   pass is much weaker.

Far Corners 8 and Knight 8 are documented custom/isotropic neighborhoods, but
they are not part of Golly's core named HROT neighborhood set. Far Corners has
good compact spaceship evidence and is the stronger appendix candidate.

Within the existing Moore-8 mode, the most valuable rule additions are the
missing LifeWiki entries with actual object or computation evidence, four
additional Golly pattern-backed C2 leads, and five standard Generations rules
represented by shipped Golly patterns. The detailed candidate lists are in
[Neighborhoods and rules](neighborhoods-and-rules.md).

For fixed patterns, use three practical size bands based on the initial
bounding box:

- **Brush**: at most `64 x 64`.
- **Seed**: at most `512 x 512`.
- **Showcase**: at most `2048 x 2048`.

The 2048 limit is per dimension, not total population. It admits several real
breeders, including two `B3/S23/C3` breeders, while excluding a few patterns
whose initial bounding boxes already exceed a 2K screen. Runtime growth is a
separate concern.

The 2026-09-06 dynamic-first catalogue pass retained 191 new current-rule
source phases or collections: 79 Brush-sized, 63 Seed-sized, and 49
Showcase-sized. It also isolated 55 particularly strong current-rule range-2
objects behind a CAViewer redistribution-license gate. The selection contains
no new still-life entry and includes twelve explicitly documented breeders
plus three related quadratic-growth or space-filling phases.

As of 2026-09-19, 112 of those candidates have been promoted into the runtime
catalogue: all 55 compact Conway objects, all 15 Brush-sized current-rule
non-Conway objects, 12 earlier curated Seed/Showcase entries, and a further
30 manageable methuselah, breeder, gun, puffer, and authored-rule patterns.
Together with the original 26 entries, the application catalogue now contains
138 patterns. The expansion report records the exact implementation split and
the 79 candidates that remain in the main technical queue.

## Documents

- [Pattern catalogue expansion, September 2026](catalogue-expansion-2026-09.md)
  records the dynamic-first bulk candidate queue, breeder coverage, range-2
  licensing gate, MCell reservoir, duplicate audit against the first 26
  runtime patterns, and subsequent runtime-promotion status.
- [Neighborhoods and rules](neighborhoods-and-rules.md) defines the documented
  range-1/range-2 neighborhood set and records recommended new rules.
- [Existing preset audit](existing-preset-audit.md) checks every current preset
  group, records the naming issue, and grades the range-2 evidence.
- [Pattern catalog](pattern-catalog.md) lists exact, size-bounded pattern
  candidates and the known coverage gaps.
- [Method and sources](method-and-sources.md) records scope, evidence policy,
  source snapshots, notation conversion, and validation limits.

## Research Storage Policy

Runtime pattern metadata is authoritative in
[patternDefinitions.ts](../../src/constants/patterns/patternDefinitions.ts),
normalized RLE payloads live under
[src/assets/patterns](../../src/assets/patterns), and shared corpus rights live
in [patternRights.ts](../../src/constants/patterns/patternRights.ts). The
runtime loader and maintenance contract are documented in the
[patterns module README](../../src/simulation/patterns/README.md). The app must
not read research documents or local research caches.

These committed documents retain durable methodology, conclusions, candidate
coverage, exclusions, pinned corpus revisions, provenance, and licensing
caveats. They deliberately do not reproduce normalized RLE payloads or the
runtime catalogue row by row.

Bulk downloads, generated inventories, validation output, and intermediate
import records may live in an optional untracked research cache. A cached
finding becomes durable only after review and explicit promotion into the
runtime metadata and payload assets or these research documents.

## Important Boundary

A pattern belongs to the complete `neighborhood + B/S/C` configuration. A
pattern discovered under one neighborhood, state count, or survival variant
must not be silently reused under another. For Generations patterns, refractory
states in the source phase are data; reducing a multistate RLE to a binary live
mask can change or destroy the object.
