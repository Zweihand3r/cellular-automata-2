# Shared Rule Randomizer And 2D Preset Catalog Milestone Archive

This document preserves the completed implementation plan for the shared rule
randomizer and expanded 2D preset catalog. It is retained as randomizer and
catalog architecture context; Git history remains the source of detailed
implementation chronology.

## Epic: Shared Rule Randomizer And 2D Preset Catalog

Status: **Complete**

Goal: replace the behavior-tag-centered 2D/3D rule randomizers with one compact,
catalog-first workflow, then expand the 2D preset catalog with exact documented
binary and Generations rules. Keep one user-facing mode control while allowing
family-specific implementations behind a shared request/result contract.

Research and candidate rules are recorded in
[`docs/rule-preset-research.md`](../docs/rule-preset-research.md).

### Target Workflow

The Rule randomizer exposes one mode selector:

- **Curated** — apply an exact preset, including neighborhood and `B/S/C`.
- **Variations** — mutate a curated anchor and return a clearly custom rule.
- **Procedural** — generate a rule without a preset anchor.
- **Any** — choose among the three with curated results weighted highest.

Curated is the default. A result records whether it is an exact preset, a
variation and its anchor, or procedural. Rule traits may remain optional preset
metadata, but they no longer control randomization.

### Phase 1: Shared Catalog And Randomizer Foundation

Status: **Complete**

- [x] Define neighborhood-aware 2D and 3D preset contracts with complete
  `B/S/C`, provenance, optional traits, randomizer eligibility, and weights.
- [x] Define a shared randomizer mode, request, and result-origin contract.
  Keep selection shared while retaining separate 2D/3D mutation and procedural
  implementations where their rule spaces require it.
- [x] Select neighborhood before preset so Moore-8's larger catalog does not
  dominate unlocked-neighborhood randomization. Choose state family explicitly
  inside the strategy rather than inheriting an unrelated previous `C` value.
- [x] Apply curated presets exactly. Mark variations as custom and retain their
  anchor only as provenance; never reuse a documented name for a mutation.
- [x] Keep B0/strobing or otherwise risky rules out of default randomization
  unless a mode deliberately opts into them.

#### Phase 1 Completion Checks

- [x] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [x] Existing 2D and 3D presets normalize and match by neighborhood and
  complete `B/S/C` without changing current user-facing randomizer behavior.
- [x] Curated, variation, and procedural results carry the correct origin.
- [x] Neighborhood-first selection prevents catalog size from biasing unlocked
  neighborhood choice.

### Phase 2: 2D And 3D Randomizer Migration

Status: **Complete**

- [x] Replace the separate Moore-8 and native behavior menus with the shared
  `Any / Curated / Variations / Procedural` control in both instruments.
- [x] Remove the Moore-8 tag-query randomizer and route both instruments through
  the shared mode boundary. Reuse existing generators and research-calibrated
  mutation logic rather than creating parallel implementations.
- [x] Migrate persisted legacy selections safely to the new default and keep
  rule/neighborhood locks, section randomization, full-instrument randomization,
  Randomize All, and snapshot history behavior coherent.
- [x] Preserve the current 3D preset catalog during this epic; only its data and
  randomizer integration may change.
- [x] Keep each instrument's user-selected randomization behavior in one typed
  `strategies` object. Use domain-specific Rule modes, Instrument focus, and
  Gradient styles beneath that shared semantic boundary.
- [x] Verify exact preset application, custom variation identity, procedural
  validity, mode persistence, locked/unlocked neighborhoods, and both C2 and
  Generations outcomes in 2D and 3D.

#### Phase 2 Completion Checks

- [x] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [x] All four modes work in both instruments: Curated applies exact `B/S/C`,
  while Variations and Procedural return Custom with accurate origin data.
- [x] Rule and neighborhood locks remain correct for section randomization,
  full-instrument randomization, and Randomize All.
- [x] Old persisted randomizer state migrates safely, and switching mode,
  neighborhood, or instrument never leaves an invalid selection.
- [x] The 3D preset catalog is unchanged, and browser console/WebGL diagnostics
  remain clean through representative 2D and 3D runs.

### Phase 3: 2D Preset Catalog Expansion

Status: **Complete**

- [x] Add high-confidence named Moore-8 C2 and Generations rules, preserving
  their original neighborhood and state count.
- [x] Add the small exact von Neumann-4 catalog and the defensible named
  Moore-24 rules.
- [x] Add selected exact-but-unnamed Moore-24 and von Neumann-12 rules as
  documented experiments. Prefer notation-first names and descriptive
  subtitles; mark any app-authored label explicitly.
- [x] Group preset presentation by active neighborhood and Binary/Generations,
  and ensure matching compares neighborhood, birth, survival, and state count.
- [x] Record source tier and URL in data or adjacent source notes. Do not add
  scaled Larger-than-Life rules, incompatible custom neighborhoods, reverse
  Generations, or unverified Softology-only leads.

#### Phase 3 Completion Checks

- [x] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [x] Every added rule matches its researched notation, state count,
  neighborhood, and provenance; duplicate names cannot collide across domains.
- [x] All four 2D neighborhoods have useful Curated pools, and
  Binary/Generations grouping, selection, and preset matching work correctly.
- [x] Documented and app-authored names remain distinguishable, and B0/strobing
  rules never enter default Curated randomization.
- [x] Existing snapshots continue restoring complete rule configurations, and
  representative presets from every neighborhood run without console or WebGL
  errors.

### Completion Checks

- [x] Both instruments retain a one-selector rule-randomization workflow.
- [x] Curated mode always returns an exact preset; Variations and Procedural
  always return Custom with accurate origin information.
- [x] Randomization never mislabels a changed `B/S/C` tuple or projects a named
  rule into another neighborhood.
- [x] Every supported 2D neighborhood has a useful curated pool, and no new 3D
  presets have been added.
- [x] Randomizer strategy choices do not mutate live instrument state, and 2D
  and 3D section actions honor their neighborhood locks.

### Deferred

- Empirical behavior scoring through probe simulations.
- Advanced filtering by behavior, mechanics, or state family.
- New rule families such as cyclic, weighted, non-totalistic, or rule-table CA.
- Pattern-specific seed recommendations and coordinated pattern selection.
