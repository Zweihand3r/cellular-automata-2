# Randomizer Screen Notes

This folder is for randomizer controls, not regular instrument editing.

Use this screen for:

- section and field locks
- the shared rule-randomizer mode and remaining archetype selectors
- randomizer action rows

Rule randomization uses the same `Curated / Variations / Procedural / Mixed`
selector in both instruments. Visual and instrument archetypes remain separate
because they still describe those generators rather than rule-source identity.

Put the actual field editor where the instrument normally controls that value.

When adding a field lock:

- add `RandomizerFieldLock` on this screen
- add compact `LockToggle` beside the normal control
- pass the appropriate lock control into switch- or phase-length-style fields

Section locks are different: keep them on section headers and randomizer target
sections.

The reusable action bar, target section, field-lock row, gradient row, and
seed-lock behavior view live under `src/controls/components`. Their 2D and 3D
wrappers subscribe to their own stores and supply instrument-specific labels;
the shared components must remain store-agnostic.
