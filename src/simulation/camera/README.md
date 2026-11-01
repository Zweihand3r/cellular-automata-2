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
