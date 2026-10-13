# Randomizer Screen Notes

This folder is for randomizer controls, not regular instrument editing.

Use this screen for:

- section and field locks
- rule modes, instrument focus, and gradient styles
- section and full-instrument randomization actions

Both instruments keep their user-selected randomization behavior in one
`strategies` object. Rule strategy uses the shared
`Any / Curated / Variations / Procedural` modes, instrument strategy is shown
as Focus, and visual generator strategies are shown as gradient Styles.

For 2D regions, Region A uses the normal Rule lock and Region B has its own
rule lock. Global instrument randomization independently generates both
unlocked rules from the shared Rule strategy when regions are enabled, with a
short retry when Region B exactly matches Region A. The Rule section's local
randomize action continues to target Region A only.
Region layout has one lock for the complete selector. Global randomization
changes its layout and parameters while preserving inversion; Structured focus
omits organic layouts. Centerable layouts remain centered two-thirds of the
time and use a visible offset for the remaining third.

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
