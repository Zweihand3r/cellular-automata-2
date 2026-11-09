# Randomizer screen

This folder edits randomization behavior: field/section locks, Rule modes,
Instrument focus, gradient Styles, and section/full-instrument roll actions.
Ordinary instrument values remain in their normal editors.

Both instruments group user choices in a typed `strategies` object. Rule uses
Any/Curated/Variations/Procedural, instrument strategy is labelled Focus, and
visual strategies are labelled Styles. Focus options differ per instrument
(2D adds Bloom), so 2D and Volume wrappers pass their own option list to the
shared Focus views. Runtime weighting, regional generation,
eligibility, and lock semantics belong to
[state/randomizer](../../../state/randomizer/README.md).

## Adding controls

- Field locks use `RandomizerFieldLock` here and compact `LockToggle` beside
  the ordinary editor. Switch/phase-length controls receive the matching lock.
- Section locks stay on section headers and randomizer target sections.
- Region A uses the normal Rule lock; Region B has its own Rule lock. Region
  layout exposes one lock for the complete selector.
- Store-free action bars, screen scaffold, target sections, gradient rows,
  field-lock controls, and seed-lock views live under
  [components/domain/randomizer](../../components/domain/randomizer/).
  2D and Volume wrappers subscribe to their own stores and supply labels.

Keep shared components store-agnostic. Follow
[control conventions](../../README.md) for layout, popovers, and focus behavior.
