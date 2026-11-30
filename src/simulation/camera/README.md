# Camera navigation

[FlyCameraController.ts](FlyCameraController.ts) is shared by native 3D and
2.5D: hold-right-button flight with pointer-lock look (drag look when the lock
is denied), keyboard thrust, Shift boost, wheel speed changes, world-space
velocity, acceleration, braking, and input cleanup. Renderers own framing, clipping, orbit targets,
and reset. [SceneCameraController](../engine/controls/SceneCameraController.ts)
coordinates Plane/Planet, each with an independent session pose.

## Frame timing and input

Call update(deltaSeconds) once per animation frame; its result reports pose
changes so paused scenes can redraw without recomposing. Simulation steps,
drawing, and exports never advance navigation or Planet spin. Spin is object
rotation, updated alongside navigation.

Flight lasts while the right button is held. Release, Esc (lock loss), blur,
hidden documents, disabling, and disposal end it, release pointer lock, and
clear keys/velocity. Release lock grants that arrive after flight ended.
W/A/S/D/Q/E are movement keys only during flight and stay free for shortcuts
otherwise; during flight, shortcuts skip them via `isFlyMovementKey`, which
does not depend on listener registration order (Plane's controller is created
lazily, after the shortcut listener). A wheel turn during flight fires `FLY_SPEED_SCALE_EVENT`
on the canvas; the canvas component scales the stored speed, so engines need
no store access. Disable on leaving spatial view.
Only the active form owns input; Seed Designer disables both scene controllers.

[clearOrbitCameraMotion](orbitCameraMotion.ts) drains Orbit damping without
changing pose/target. Fly velocity stays in world space when looking around.
Controllers receive world-unit speed: Plane scales settings by half its maximum
grid span to match Volume's two-unit bounds; unit-radius Planet uses Volume's
relative scale.

## Navigation, projection, and commands

Orbit is the resting navigation: left-drag rotates, middle-drag pans, and the
wheel zooms; the right button is reserved for flight. There is no saved mode:
flight starts from Orbit and hands back to it (Unity/Unreal viewport style).
Volume Auto orbit is separate. 2.5D flight uses Perspective and returns to the
chosen projection on release. Handoffs preserve pose and clear residual
motion; ending flight sets the Orbit target along the current look direction at
the pre-flight distance. Pose checkpoints end flight first. Fly tuning is
serialized; pose, velocity, keys, and pointer lock are not.

Plane offers one-shot Overhead/Aerial/Corner/Oblique commands, with no saved
selected mode. Reset returns each form to its default; Planet/Volume have no
additional presets. Commands clear Fly velocity/damping without stepping.
[Camera UI](../../controls/README.md) shares actions across compact/full controls.

While orbiting, presets/Reset ease through [CameraTransition](cameraTransition.ts)
over CAMERA_TRANSITION_SECONDS. Target moves linearly; azimuth/polar angles
ease around world up, with geometric distance/zoom interpolation. This preserves
Overhead's screen orientation at the pole. Orbit/Auto orbit remains idle during
transition; drag/pan/zoom cancels in place. Bounds/grid/size/projection/navigation/
display changes and pose capture finish at the destination first. Initial
framing, flight, reduced motion, and commands switching projection jump directly.

## Framing and bounds

Plane defaults to Perspective Overhead. Initial framing, Reset, and Overhead
sample Flat's current zoom/pan. Orthographic Overhead aligns with the flat
grid; Perspective keeps height parallax. Aerial fits finite grid, terrain,
platform padding/thickness. Corner/Oblique permit cropping using the same
bounds. [cameraFraming.ts](cameraFraming.ts) computes projection-aware box
framing; Overhead uses Orbit's safe polar epsilon.

Planet uses DEFAULT_PLANET_CAMERA_FILL in
[camera.ts](../../constants/camera.ts), a maximum surface-diameter fraction of
the shorter viewport edge. Initial raised bounds participate before first
presentation. Reset applies changed framing defaults. Volume keeps its
diagonal default.

After initial presentation, grid/height/ground/viewport edits preserve world
position, orientation, target, and visible vertical extent. Update only aspect,
clipping, and navigation limits; limits include the current pose to avoid
silent clamping. A changed grid may extend offscreen until a preset/Reset.

## Engine recreation

Grid configuration recreates the 2D engine. Its React hook retains detached
[SceneCameraPoses](sceneCameraPose.ts) checkpoints for both forms and Fly's
Normal handoff distance across recreation, within canvas lifetime. These stay
outside snapshots; unvisited forms keep default framing.

Wait for a valid viewport/grid resize before establishing initial pose or
consuming queued commands. Ordinary commands run after Scene settings sync,
so a Reset issued with new bounds/projection uses those settings.
