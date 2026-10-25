# Camera navigation

`FlyCameraController` is shared by native 3D and Landscape. It owns pointer-lock
look, keyboard thrust, world-space velocity, acceleration, braking, and input
cleanup. Call `update(deltaSeconds)` once per animation frame; rendering, export,
and simulation stepping must not advance navigation. Its return value reports
position or rotation changes so paused Landscape can redraw without recomposing.

Disable the controller when leaving a spatial view. Disabling or disposing
releases pointer lock and clears movement; unlocking, blur, and hidden documents
also clear held keys and velocity. Pending lock grants are released if the view
has since been disabled or disposed. Movement key handling runs during capture so
modified Q/E input cannot also trigger simulation shortcuts.

`clearOrbitCameraMotion` drains residual OrbitControls damping while preserving
the camera pose and target. Each renderer owns framing, clipping, its normal
navigation target, and reset. Controllers receive world-unit movement speed;
Landscape scales shared speed settings by half its maximum grid dimension to
match the two-world-unit Volume bounds.

Normal/Fly uses the existing `orbit | fly` values; Normal is the UI label for
manual target-based navigation. Auto orbit remains a separate Volume setting.
Landscape temporarily uses Perspective for Fly and retains its Normal projection.
Camera settings are serialized per instrument; pose, keys, velocity, and pointer
lock remain transient. Planet camera integration is deferred.
