# Instrument snapshots

Snapshots capture reproducible configuration for a typed `2d` or `3d`
instrument. They do not record live GPU cells. 2.5D uses the 2D schema with
spatial display settings; visible mode follows restored configuration.

## Contract and version policy

[snapshotTypes.ts](snapshotTypes.ts) owns the current version and serialized
types. [defaultSnapshot.ts](defaultSnapshot.ts) and
[volumeInstrumentSnapshot.ts](volumeInstrumentSnapshot.ts) supply complete
per-instrument defaults.

Current version is 21, which removed the Normal/Fly camera mode: 2D
`cameraNavigation` holds only fly speed/acceleration/braking, and Volume has no
`cameraMode` (flight is hold-right-click, never saved). Spokes requires signed
`twist` and replaces the former Spiral layout. Its rotation is counterclockwise degrees for the whole pattern,
independent of spoke count. Procedural seed/custom-brush IDs include Spokes
and Contours (Contours was added as a new allowed value, without a version
bump). Age stamp modes Smooth noise, Angular, and Follow mode were added the
same way. Seed parameters are clamped against the pattern on restore, so Shape
and Spokes saved before Warp load unwarped (Warp off).

- Support only the current version. Reject old/mismatched versions and unknown
  keys with clear errors. Do not add migrations or legacy aliases.
- Bump the version when an existing serialized key changes type or meaning,
  or is renamed, removed, or replaced.
- Additive top-level state fields can retain the version when omission safely
  supplies the instrument default without reinterpreting existing data.
  Capture and save must still emit complete current configurations.
- `seedAgeStampRamp` (both instruments) was added this way: saves without it
  load with the plain ramp (no reverse, one repeat, full range).
- Two nested exceptions: a wave region selector may omit `unevenness`, and
  a rings selector `shape`, each added after those layouts were first
  saved; they then load with the plain sine (unevenness 0) and circles.
  Capture always writes them.

[snapshotCodec.ts](snapshotCodec.ts) accepts partial current-version clipboard
and console authoring. Require `type` and `version`; omitted `state` or
top-level state fields come from that instrument's default snapshot, never its
current live store. Supplied nested objects must be complete; arrays replace
defaults. Validate both the supplied partial values and the materialized result,
including enum/range checks and cross-field relations.

## Capture and restore

[instrumentSnapshot.ts](instrumentSnapshot.ts) and the Volume counterpart
create/clone configuration and build normalized store patches. The codec owns
import validation.
[snapshotApplication.ts](snapshotApplication.ts) coordinates both instruments.

1. Cancel superseded seed/brush payload requests. Restore and validate embedded
   user-pattern dependencies, then load any fixed-brush payload before activation.
2. Reject stale asynchronous completions using application/target versions.
3. Resolve the target grid before reconciling seed regions and parameters.
   Apply the configuration patch and request seed application.
4. Preserve the target instrument's family strategy while rebasing its session
   generation-context colors from the restored gradients and Background.
5. Select the snapshot's instrument family. The other instrument's configuration
   and generation context remain independent.

Resolved integer grid dimensions are reproducibility metadata, even when the
original grid was viewport-derived. With grid restoration enabled, use those
dimensions rather than adapting the pattern to the receiving window. The
application helper's `applyGrid` option controls whether grid metadata is applied;
otherwise reconcile against the receiving instrument's resolved grid.
Serialize exact grid-local geometry in cell coordinates when reproduction
matters; viewport pixels and percentages are unsuitable substitutes. Use
normalized coordinates only for geometry intentionally scaled with resolution,
such as analytic [region layouts](../../simulation/rules/README.md#split-rules).

Snapshots include visual layers, complete disabled-layer gradients/timing,
sizing, scene configuration, camera navigation settings, and supported tools.
They exclude camera pose/motion/pointer lock, selection geometry, command
tokens, previews, export preferences, visual generation context, and GPU data.
2D captures `brushEnabled` from the active tool and restores Brush or None;
Selection is session-only. Flat zoom is serialized; scene camera poses are not.

Current 2D capture serializes procedural seed settings. Image assets and fixed
seed selection/placement are not portable snapshot seed sources. Do not imply
that configuration restore reproduces an arbitrary live image/fixed seed.

## User-pattern dependencies

A 2D snapshot with a user fixed-brush reference carries its metadata and base64
logical cells in `userPatterns`; built-in references use an empty array.
Only the referenced dependency is accepted. Missing dependencies default to
empty for current-version configurations with built-in references.

Restore registers a session copy without silently saving to My patterns.
Preserve an existing library rename and reject conflicting IDs. Deleting a
library entry therefore does not break a portable snapshot. Volume rejects
user-pattern dependencies. See [patterns](../../simulation/patterns/README.md)
and [storage](../../storage/README.md) for payload and library ownership.

## Extending the schema

Update types, defaults, capture/clone, validation, application, and snapshot
presentation together. Check complete round trips, omitted additive fields,
invalid nested values, resolved-grid restoration, and asynchronous dependencies
as applicable. [useSnapshotStore.ts](../useSnapshotStore.ts) owns saved and
session collections; [console commands](../../app/console/README.md) use the
same codec/application boundary.
