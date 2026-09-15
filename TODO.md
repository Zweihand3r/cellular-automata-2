# TODO

## Lifecycle-Led Instrument Randomizer

Status: **Deferred refactor**

Revisit after the 2D and 3D instruments are closer to feature complete. The
current randomizer follows control-panel domains and treats Age/Trails timing
mainly as visual state; instead, lifecycle should guide full-instrument
composition.

- Make lifecycle timing—Age/Trails length and looping—a first-class randomizer
  context.
- Add global gestures such as Pulse, Rise, Flare, and Flow, composed as:
  gesture → lifecycle → rule → seed → visual/form response.
- Treat gestures as weighted affinities, not fixed recipes.
- Let locked lifecycle values constrain and inform downstream choices.
- Keep section randomizers independently useful for targeted changes.
- Coordinate age-driven color, sizing, and future temporal effects without
  coupling the 2D and 3D live stores.
