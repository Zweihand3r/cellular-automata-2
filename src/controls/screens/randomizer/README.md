# Randomizer Screen Notes

This folder is for randomizer controls, not regular instrument editing.

Use this screen for:

- section and field locks
- archetype selectors
- randomizer action rows

Put the actual field editor where the instrument normally controls that value.

When adding a field lock:

- add `RandomizerFieldLock` on this screen
- add compact `LockToggle` beside the normal control
- use `Checkbox lockTarget` for checkbox-style fields

Section locks are different: keep them on section headers and randomizer target
sections.
