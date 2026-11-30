# Randomizer screen

This folder edits randomization behavior: field/section locks, Rule
Randomize sources, Focus and Prefer curated rules, gradient Styles, and
section/full-instrument roll actions. Ordinary instrument values remain in
their normal editors.

Both instruments group user choices in a typed `strategies` object. Rule's
Randomize selector offers Any/Curated/Variations/Procedural (the internal rule
`mode`), instrument strategy is labelled Focus, the visual family strategy is
labelled Recipe, and layer gradient strategies are labelled Styles. Focus options differ per instrument (2D has Any and Random,
then a Forms group of Structured, Kaleidoscope, and Organic and a Patterns group
of Maze, Bloom, Circuit, Traces, Islands, Waves, and Geometric; Volume has Any and Random,
then a Forms group of Structured, Kaleidoscope, and Organic and a Patterns group
of Crystal, Bursts, and Fractals), so 2D and Volume wrappers pass their own
option list to the shared Focus views. Focus selects show groups as labelled
sections
(`createFocusSelectItems`), and the toolbar Focus list prefixes each grouped
option with its group's initial, as rule presets show B and G. Once a Randomize
has run, the Focus label always shows the focus it used as a "Last used: Maze"
summary, like the recipe row's, even when the select now shows another
focus; the toolbar Focus trigger adds it to its label. The Age and Trails style
rows (here and in the Visual editors) name what their last shuffle rolled, as
"Rolled: Streak · Train · Crisp", only while the layer keeps that gradient.
The Age and Trails groups each show their palette as a strip beside its lock,
with spares hollow; the swatches themselves are edited in the Visual panel and
editors.

When rolls keep a neighbourhood the Focus does not support (see [focus
support](../../../state/randomizer/README.md#global-focus)), a control override
note under Focus says rolls there use Random; its neighbourhood name (Moore 8
when the Focus supports it) is an inline button that switches to it, as the
Neighborhood select would. The toolbar Focus trigger adds the note's text to its
label. It shows only while global rolls keep the neighbourhood (Rule or
Neighborhood locked); the Focus selection itself never changes. Volume shows the
same note (Crystal needs Von Neumann 6); both instruments share
`UnsupportedFocusNoteView` and its text. Volume also notes a world the Focus
does not suit, whatever the locks, as plain text without a button: Fractals
loops only at some cube sizes without wrap, set in the Grid section.

Only Focus, Prefer curated rules, and locks shape global and section rolls; a
section roll is a global roll limited to that section. This screen's Rule,
Seed, and Visual section buttons follow the Focus, and their labels name the
focus they will use ("Randomize seed · Organic"); the same buttons on panel
section headers and the toolbar roll Random (see
[section rolls](../../../state/randomizer/README.md#global-focus)). The
Prefer curated rules switch sits under Focus in the shared action bar and
steers only those rule rolls; it is neither a lock nor a shuffle selector.
Every other selector sits beside its own shuffle button and steers only that
shuffle; anything that should survive a roll needs a lock, not a selector.

The shared action bar follows the same row pattern: Focus sits beside the
Randomize shuffle, and Force Randomize runs that roll with every lock treated
as off, leaving the locks set. The home panel pairs it with Configure Locks,
which opens this screen; this screen pairs it with Reset Locks. In the home
panel only (`showSectionRolls`), a Rule, Seed, and Visual row of shuffle
buttons sits above that row: shortcuts for this screen's section buttons, so
they follow the Focus and their titles name it. This screen has those rolls on
its section headers instead. There is no
bulk reset for selectors: each one is visible beside its own shuffle. Runtime
weighting, regional generation, eligibility, and lock semantics belong to
[state/randomizer](../../../state/randomizer/README.md).

## Adding controls

- Field locks use `RandomizerFieldLock` here and compact `LockToggle` beside
  the ordinary editor. Switch/phase-length controls receive the matching lock.
  The Cell Sizing and Heights rows (Volume: Cell Sizing) show the Living,
  Refractory, and Trails modes the gradients set
  ([sizing follow](../../../state/randomizer/README.md#visuals-and-ownership));
  their locks are the section-header lock buttons of the Cell sizing sections
  in the Visual editors and the Heights section in the Scene editor, plus an
  inline lock on the Scene section's Heights row.
- This screen shows every lock in one place, always clickable, even when its
  field or feature does not apply right now (regions off, Image or Fixed
  seeds, patterns without variants). Show N/A or a short note instead of
  disabling the lock. Such a lock usually waits until its field is next used;
  a lock with an immediate side effect says so in its note. Variant's note
  always ends "Locks Mode too" because of the
  [Variant/Mode dependency](../../../state/randomizer/README.md#seed-weights-and-locks).
- Section locks stay on section headers and randomizer target sections.
- Region A uses the normal Rule and Composition locks; Region B has its own
  Rule and Composition locks. Region layout exposes one lock for the complete
  selector. The Regions section lists both Rule rows, then both Composition
  rows, each led by an A or B chip in its region's outline colour; the chips
  double as the legend.
- The Seed section ends with a Randomize specimen selector (Any or one
  Specimens specimen) beside its shuffle, which rolls the whole board as
  that specimen, like the Regions section's pairing selector
  ([Specimens](../../../state/randomizer/README.md#global-focus)).
- Store-free action bars, screen scaffold, target sections, gradient rows,
  field-lock controls, and seed-lock views live under
  [components/domain/randomizer](../../components/domain/randomizer/).
  2D and Volume wrappers subscribe to their own stores and supply labels.

Keep shared components store-agnostic. Follow
[control conventions](../../README.md) for layout, popovers, and focus behavior.
