# Camera navigation

`FlyCameraController` is shared by native 3D and 2.5D. It owns pointer-lock
look, keyboard thrust, world-space velocity, acceleration, braking, and input
cleanup. Call `update(deltaSeconds)` once per animation frame; rendering, export,
and simulation stepping must not advance navigation. Its return value reports
position or rotation changes so paused 2.5D can redraw without recomposing.

Disable the controller when leaving a spatial view. Disabling or disposing
releases pointer lock and clears movement; unlocking, blur, and hidden documents
also clear held keys and velocity. Pending lock grants are released if the view
has since been disabled or disposed. Movement key handling runs during capture so
modified Q/E input cannot also trigger simulation shortcuts.

`clearOrbitCameraMotion` drains residual OrbitControls damping while preserving
the camera pose and target. Each renderer owns framing, clipping, its normal
navigation target, and reset. Controllers receive world-unit movement speed;
Plane scales shared speed settings by half its maximum grid dimension to
match the two-world-unit Volume bounds. Planet has unit radius and uses the
same relative movement scale as Volume.

Normal/Fly uses the existing `orbit | fly` values; Normal is the UI label for
manual target-based navigation. Auto orbit remains a separate Volume setting.
2.5D temporarily uses Perspective for Fly and retains its Normal projection.
Camera settings are serialized per instrument; pose, keys, velocity, and pointer
lock remain transient. Plane and Planet share `SceneCameraController`, with
independent camera poses and form-specific framing. Only the active form owns
input. Seed Designer disables both controllers while its flat inspector is open.
Planet spin advances alongside camera navigation once per animation frame;
drawing, simulation steps, and exports never advance either.

Plane's camera view presets are one-shot pose commands, not saved camera modes.
Its Camera section exposes View icon buttons in Normal navigation, and the
2.5D toolbar's Scene row offers them as an expanding strip.
Reset restores the form's default. Commands clear Fly velocity and Orbit
damping and use the existing engine presentation path without stepping the grid.
Their command IDs and poses are transient and are not part of snapshots.

In Normal navigation, presets and Reset (Plane, Planet and Volume) ease to their
pose over `CAMERA_TRANSITION_SECONDS` through `CameraTransition`. The framing
code computes the destination as before; the transition then restores the
captured start pose and advances inside each controller's per-frame camera
update, which already runs while paused. The target moves straight, and the
camera orbits it as OrbitControls does: azimuth around world up and polar angle
ease separately, so Overhead's on-screen rotation stays continuous instead of
snapping at the pole. Distance and zoom ease geometrically.
OrbitControls (and Auto orbit) stays idle during the move. Any drag, pan or
zoom cancels it in place. Grid, bounds, size, projection, navigation or display
changes and pose capture finish it at the destination first. The first framing,
Fly, a projection switch inside the command, and reduced motion jump instead.

Plane defaults to Perspective Overhead. Its ground framing samples the flat
viewport's current zoom and pan on first use, Reset, and choosing
Overhead. It retains its own pose between display switches. Perspective retains
parallax above the ground; Orthographic Overhead aligns the whole surface with
the flat grid. Aerial shows the complete finite grid at an angle, including
configured terrain height and platform padding/thickness. Corner and Oblique
intentionally allow cropping. Their framing uses those same bounds.
`cameraFraming.ts` computes box framing for presets in both projections.
Overhead uses OrbitControls' safe polar epsilon to keep the grid upright while
allowing ordinary rotation away from the top view.

Planet's default framing uses `DEFAULT_PLANET_CAMERA_FILL` in
`src/constants/camera.ts`: this fraction sets the maximum surface diameter
relative to the shorter viewport dimension. Increase the fraction to
zoom in or decrease it to zoom out, then use Reset view to apply the new default.
Initial raised-surface bounds are resolved before the first presentation, so
they participate in default framing.
Subsequent height or surface edits preserve the camera pose; Reset can
reframe it. Native 3D retains its original diagonal default. Planet and native
3D expose navigation and Reset without additional view presets.

After the first presentation, grid, height, ground and viewport changes preserve
the camera's world position, orientation, target and visible vertical extent.
Only the projection aspect, clipping planes and navigation limits follow the
new bounds. A resized grid may therefore extend beyond the view until a preset
or Reset is chosen again. New limits include the current pose so OrbitControls
cannot silently clamp it on the next frame.

Grid configuration currently recreates the 2D/2.5D engine. The React engine hook
keeps detached `SceneCameraPoses` checkpoints across those recreations, including
the inactive form and Fly's Normal handoff distance. Checkpoints are local to the
canvas lifetime and stay outside instrument snapshots. Unvisited forms retain
their default framing. Initial presentation waits until the viewport resolves
the real grid dimensions, so the temporary seed target cannot establish a pose.
Commands issued during engine recreation wait for its first valid resize, then
apply once. Ordinary commands run after Scene settings have synchronized, so a
Reset in the same update uses the new bounds and projection.
