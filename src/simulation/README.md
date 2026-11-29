# Simulation contracts

The 2D instrument and native [Volume instrument](volume/README.md) own separate
engines and GPU targets. They share exact rule-state semantics, lifecycle
packing, lineage helpers, and reusable generation utilities.

## Cell texture

State uses nearest-filtered unsigned-byte RGBA textures with ping-pong targets.
Readers and writers share [cellState.ts](cellState.ts),
[cellPhase.ts](cellPhase.ts), and [lineageEncoding.ts](lineageEncoding.ts).

| Channel | Meaning |
| --- | --- |
| R | Empty `0`, refractory countdown `1..C-2`, alive `255` |
| G+B | One tagged 16-bit code: Age `0..32767`, Trails `32768..65535`, each with a 15-bit normalized phase |
| A | Indexed lineage IDs `0..7`; 2D image hue-saturation encoding uses neutral `0` and `1..240` for 24 hues × 10 saturation levels |

Hue-saturation bytes 241..255 are unused. Volume uses indexed lineage only.

Only exact alive cells count as neighbours or follow survival; only empty
cells can be born. A failed survivor enters `C-2` and counts down to zero.
C2 has no refractory states. Rule changes normalize refractory values without
clearing valid lifecycle or lineage data; [regional rules](rules/README.md)
also interpret the current cell against its region's state count.

## Lifecycle and presentation

Birth starts Age at one age step; survival advances it. Death replaces Age
with a Trails tag. Trails onset is independent of layer visibility:

- `at-death`: advance on death and throughout refractory countdown.
- `after-refractory`: store tagged phase zero while waiting; first advance on
  the `R=1 -> R=0` release step. With C2, first advance is on death.

Non-looping phases clamp at one; loops wrap. A terminal Trail stays tagged
until rebirth or an explicit mutation. Matching Background is not expiry.
Tagged phase zero must remain distinguishable from an untagged empty cell.
Layer switches never reset phases, reseed, or gate their advancement.

Enabled treatments compose in this order: Background, Trails on rule-dead
cells, Refractory during positive countdown, Alive color, then Age on living
cells. Age remains visible when Alive color is off. After-refractory Trails
wait until release, even when Refractory is hidden. Lineage treatment follows
this composition.

Each lifecycle layer retains its gradient and timing while disabled.
Independent sizing/height profiles follow the same interpreted phases and
visibility. Living sizing follows Age even when Alive supplies the color.
Fixed/Grow/Shrink apply to every profile; Pulse is Living/Trails only.
See [2D presentation](engine/README.md) and [visual generation](../visual/README.md).

## Writers and shader variants

- Seed, brush, preview, inversion, and direct-mutation code must use the shared
  packing contract. Default live additions start at one Age step; explicit
  age/state stamps may supply another phase. Erase and clear write zero.
- Pure copies/transforms preserve all channels. Never filter packed simulation
  bytes to interpolate state, phase, or lineage.
- Default rule/display shaders remain lineage-free. Generate inheritance and
  color-decoding variants only when the applied lineage strategy requires them.
  Keep applied encoding separate from configured seed settings; an unapplied
  image preview must not reinterpret live cells.
- A render pass must never sample the target it writes. The spare simulation
  target can serve as previous-state memory between passes.

## Subsystems

| Work | Start here |
| --- | --- |
| 2D lifecycle, rendering, grid/viewport | [engine](engine/README.md) |
| Transitions, neighbourhoods, regions, rule catalogue | [rules](rules/README.md) |
| Whole-grid patterns, images, seed previews | [seeding](seeding/README.md) |
| Local stamps and pointer application | [brush](brush/README.md) |
| Fixed-pattern payloads and transforms | [patterns](patterns/README.md) |
| Cell-space selection and readback | [selection](selection/README.md) |
| Camera navigation | [camera](camera/README.md) |
| Image capture | [export](export/README.md) |
| Fixed-sun shadow maps (2.5D and Volume) | [SceneShadowPass.ts](shadows/SceneShadowPass.ts) |
| Three-face instanced boxes (Cityscape, voxels) | [cameraFacingBox.ts](cameraFacingBox.ts) |
| Native volumetric automata | [volume](volume/README.md) |

Playback accumulators live in engine React adapters. Exact bursts share
[runBurstCommand.ts](playback/runBurstCommand.ts); frame/step limits live in
[defaults.ts](../constants/defaults.ts). Navigation advances once per animation
frame, independently of automata step count.
