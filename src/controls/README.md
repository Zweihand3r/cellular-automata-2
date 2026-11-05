# Control UI Conventions

The control panel uses plain CSS with component-owned styles.

## Component organization

Shared control components are grouped by what they know about:

- `components/ui` contains reusable interaction and display widgets. These
  components must not depend on instrument, randomizer, seed, rule, or snapshot
  state. UI-owned state, such as the color-picker store, is allowed.
- `components/layout` contains panel, section, and control-row structure. It
  may depend on UI state used to manage that structure.
- `components/domain` contains reusable controls that understand instrument
  concepts. Group these by the matching domain, such as `rules`, `seeding`,
  `simulation`, or `snapshots`.

Screens and store-connected sections compose these shared layers. Dependency
flow should remain `screens/sections -> domain -> layout/ui`; generic UI must
not import from `domain`.

Use these names for reusable section boundaries:

- `XSectionView` is a complete, store-free reusable section.
- `XSection` and `VolumeXSection` are store-connected wrappers.
- `XControls` is reusable content that does not render the section container.
- `XSectionShell` provides a header or container and accepts arbitrary section
  contents.

Cell motion profiles (Flat and Volume Cell sizing, Scene heights) share
`CellMotionProfileControls` and its `CellMotionCurveEditor`. The editor plots
the profile over its phase and edits the existing `{ mode, min, max }` values.
A Fixed / Grow / Shrink / Pulse segment picks the mode directly; dragging the
start/end handles also sets Grow, Shrink, or Fixed from their order, and Pulse
uses base/peak handles. `cellMotionCurve.ts` owns that mapping.
The plotted curve samples `cellSizingFactor`, the CPU copy of the shader curve
in `simulation/shaders/cellSizing.ts`; keep the two identical.
`CellMotionCurveThumbnail` draws the same curve at chip size for compact rows.

## Control surfaces

Control surfaces use unprefixed names for normal content and names containing
`Toolbar` for compact controls. Presentation-neutral behavior belongs in hooks
or `*Trigger` components; each surface owns its markup, styles, and props.
When both surfaces exist, expose thin named wrappers instead of a public
normal/toolbar presentation variant. Shared content may keep a private branch.

`PresetMenu` / `ToolbarPresetMenu` and `VisualPresetMenu` /
`VisualPresetToolbarMenu` share menu contents, item tooltips, and navigation.
Toolbar selection restores focus for keyboard activation; pointer selection
may close without restoring it. Normal preset selection restores focus.

`useControlTooltip` owns anchor/forwarded-ref merging and the simple tooltip
lifecycle for `Button`, `ToolbarButton`, `InlineIconToggle`, and section titles.
Hover and focus show enabled tooltips; blur, pointer leave, click, context
activation, and disabling dismiss them. Surfaces dismiss before consumer
actions and retain their own event APIs, labels, input hints, and delays.
`Button` uses a custom tooltip only for input hints and otherwise keeps native
`title`. `ToolbarButton` keeps its custom resolved-title tooltip and native
title fallback without hints. Warning, overflow-dependent, delayed preset-item,
and status tooltips remain specialized.

Ordinary anchored dialogs use `PopoverTrigger`, usually through `PopoverButton`
or `ToolbarPopoverButton`. It owns activation, portals, positioning, dismissal,
focus restoration, disabled dismissal, and trigger ARIA. Custom triggers must
apply every supplied ref, handler, disabled state, and ARIA value. Lineage
identity colors, Pattern Catalogue filters, and compact Seed area settings
follow this path. Direct `useAnchoredPopover` consumers are justified for
`ColorPicker` (dismissal decides commit or cancel) and `Select` / `Picker`
(specialized listbox focus, keyboard state, sizing, and empty/disabled behavior).
`PointPopover` uses that same foundation for pointer-anchored dialogs. Its
separate focus-return target is not an inside-click target: clicking the canvas
outside a canvas menu still dismisses it. Element-anchored behavior is unchanged.

`ToolbarSelect` is the compact select surface. `ToolbarOptionPanelButton`
navigates to a replacement inline `ToolbarOptionPanel` page and unmounts; it
does not advertise `aria-haspopup`, `aria-expanded`, or `aria-controls`.
The navigation caller uses activation event detail to request keyboard focus.
`ButtonGroup` defaults to a `div`; use `as="span"` for segments inside section headings.

Keep select triggers automatically sized. Feature CSS must not add a fixed
`width` or any `min-width` to `Select`, `ToolbarSelect`, `SummarySelect`, or
other select triggers.

Controls need accessible labels, the relevant pressed/selected/expanded state,
and native keyboard activation. Popovers preserve Escape dismissal and focus
return to their trigger; outside-pointer and focus-out dismissal leave focus
with the user's destination. Keep specialized interaction contracts in their
own controls instead of broadening generic triggers.

## Style ownership

- A component that introduces class names owns them in a matching
  `Component.css` file beside `Component.tsx`.
- Composition-only components do not need empty CSS files.
- Components import their own CSS directly. Do not import another feature's
  stylesheet to reuse its class names.
- A parent may position a child's root class, but the child owns its internal
  appearance and interaction states.
- Repeated markup and styling should become a small shared component before it
  becomes a shared selector copied across feature files.

## Global styles

- `src/index.css` owns theme tokens, document resets, typography inheritance,
  selection styling, and native scrollbars.
- `src/App.css` owns only the application shell.
- Bare element appearance selectors such as `button`, `input`, or `output`
  belong only in the reset. Interactive component appearance must be scoped to
  a component class.

## Selectors

- Qualify state modifiers with their component root, such as
  `.custom-select.is-open`; do not style standalone `.is-open` or `.is-active`
  selectors.
- Prefer one low-specificity component root over selectors that depend on
  `.control-panel` or import order.
- Avoid `!important`. Resolve ownership or component variants instead.
- Dynamic colors, gradients, dimensions, and portal positions may continue to
  use inline CSS custom properties.

## Verification

Styling migrations should not change instrument behavior. Check:

- floating and docked panels;
- desktop and the `760px` mobile layout;
- every panel screen;
- hover, keyboard focus, pressed, open, and disabled states;
- popovers, select menus, and custom scrollbars;
- user-selected primary theme colors.

Run `npm run lint`, `npm run build`, and `git diff --check` after substantial
UI changes.

## Shared interaction paths

- The instrument picker exposes 2D / 2.5D / 3D. Its visible mode is derived from
  the simulation family and display state through `useInstrumentViewMode`;
  `setInstrumentViewMode` is the shared mode action. 2D and 2.5D keep the same
  canvas/engine mounted. Scene's Form selector offers Plane and Planet. Both use
  one shared Cityscape/Landscape selection, defaulting to Cityscape. Surface uses
  icon segments in both expanded controls and the collapsed header: Building2
  for Cityscape, Mountain for Landscape, and a Planet-only Plain segment using
  the custom flagless LandPlot icon. `SurfaceControl` and `SurfaceToolbarControl`
  derive the active segment from `surfaceType` and `planetPlain`. Plain hides
  height, color and shadow controls while retaining the shared surface selection.
  Choosing a raised segment on Planet updates its surface and clears Plain
  atomically. Plane ignores and retains Planet's Plain flag.
  Raised surfaces share height, color and shadow controls; smoothing and color
  blending apply only to Landscape.
  Scene editor's Black background switch appears below Shadows for either form,
  including Plain Planet. It overrides the profile/Clay backdrop without changing
  ground or cell colors. Endless-ground fog fades toward the selected backdrop.
  Planet omits Plane's ground controls. Both use the separate
  Camera section.
  In 2.5D the main toolbar's Tools slot becomes the Scene slot. Left click
  expands a Plane / Planet form picker; right click opens a compact Scene row:
  a Form option page, Surface, the Amphora `SceneClayToolbarToggle` (hidden
  for Plain; the collapsed Scene header uses the same toggle), the form's own
  option page (Plane Ground or Planet Atmosphere), and one camera action. The
  Ground/Atmosphere trigger stretches so the row has no gaps. On Plane the
  camera action expands from its center into the four one-shot view presets
  through `ExpandingToolbarActionControl`, shifted so its right edge meets the
  row's; on Planet it resets the camera. Navigation,
  projection and Fly speed stay in the Camera section, and `F` / `V` still
  switch navigation and reset the camera. Smoothing, blend, shadows, platform
  size, background, spin and heights stay in the panel.
  The home Scene section keeps the most-used controls in this order: Form and
  Surface; the shared surface rows (smoothing, Color with its Clay toggle, and
  Blend for Custom blend); the form's own rows (Plane's Ground, or Planet's atmosphere and spin);
  and last a Heights row of curve chips that each open that layer's curve
  editor in a popover. The editor uses the same order and ends with its Heights
  section. The Scene editor screen (title right-click or Open scene editor)
  holds every Scene control plus the full Heights section. Both compose the rows
  in `sections/scene/SceneControls.tsx`; each row hides itself where it does not
  apply. The editor falls back to home outside 2.5D.
  Changing display remounts only the toolbar to dismiss stale tool contexts.
  The shared Grid section offers viewport-derived shortcuts for Flat, square
  shortcuts for Plane and 2:1 shortcuts for Planet; choosing a form never changes
  grid dimensions. The Scaling icon beside the dimension fields opens Quick size.
  Manual mode also exposes this icon in the collapsed Grid toolbar. Both menus
  use the same options, ordered by resolution from smallest to largest.
  Flat shortcuts target the former discrete Cell size stops
  (1/2/3/4/5/6/8/10/12/16/24px) and select a fixed Manual resolution. The menu
  labels show dimensions only. Window resizing refreshes suggestions without changing a
  Manual grid. Visual Cell sizing offers a 16px recommendation for Auto or a
  viewport-derived Manual resolution, rather than another Cell size slider.
  Image Seed Designer offers one Resolution select in both Auto and Manual
  using the same Grid presets, with Image size as its final option. Its trigger
  shows current dimensions without inserting custom sizes into the options.
  Choosing any option sets a fixed Manual grid. Image size is disabled until an
  image is available and shows its achievable dimensions and any grid-limit
  adjustment directly in the option label.
  See `src/visual/README.md`.
- 2.5D and Volume compose the same `CameraSectionView` and Fly controls.
  Volume's toolbar keeps the Normal/Fly picker and inline camera context;
  2.5D's toolbar offers only the Scene slot's camera action. Both 2.5D forms use
  these controls; planetary Spin rotates the object separately. Instrument wrappers own
  their state: 2.5D adds Normal projection, while Volume adds Auto orbit.
  Fly always uses Perspective; 2.5D retains its stored Normal projection.
  Icons: Video for Normal navigation and camera views, Rocket for Fly, Orbit
  for Volume's Auto orbit toggle.
  `F` changes navigation and `V` resets the camera in either spatial instrument.
  Plane's Normal navigation also exposes one-shot View presets:
  Overhead (default), Aerial, Corner, and Oblique.
  Projection remains independent. The 2.5D collapsed Camera header omits
  Projection (it stays in the expanded section) and uses a narrower navigation
  select. On Plane in Normal it shows `CameraViewToolbarButtons` and drops the
  header Reset, since Overhead is the default view. `CameraViewButtons` renders a
  compact strip of icon action buttons with named tooltips. The Lucide-style
  custom icons use grid tilt, with a flat grid viewed diagonally for Corner.
  Buttons have no persistent selected state because each preset is a one-shot
  action. Reset restores the form's default view.
  Planet and Volume expose navigation and Reset without view presets.
  Aerial frames the entire finite Plane grid and platform at an angle. Grid and
  Scene edits preserve the current camera view; choose a preset again to reframe
  changed bounds.
  See `src/simulation/camera/README.md`.
  Volume's camera context uses a replacement inline navigation page with the
  same keyboard focus return and hover guards as Seed. Auto orbit fills the
  remaining row width, with compact navigation, Reset, and Back controls.
  Fly exposes speed directly through `ToolbarSliderField`, matching
  the transport context. Collapsed section headers retain the speed popover.
- Panel-mode and canvas-tool selectors share `ExpandingToolbarRadioControl` for
  horizontal expansion, radio selection, keyboard navigation and focus return.
  Option right-clicks open contextual controls without changing the selected
  value; they close the expansion before handing off to the toolbar context.
  `ExpandingToolbarActionControl` is the one-shot variant: no selected state,
  no context menu, and arrows move focus without acting. Either variant's
  parent may set `--expanding-toolbar-control-shift` to slide the open strip left.
- Anchored portal popovers use the `PopoverTrigger` foundation described above,
  with direct `useAnchoredPopover` reserved for specialized interactions.
- Order section-header controls with compact selects or other non-icon triggers
  first, followed by one contiguous group of icon popover triggers, action
  buttons, and toggles whenever conditional visibility allows.
- Give every conditional or custom section-header control a stable, descriptive
  ID so layout animations preserve control identity across state changes.
- Panel screens use `usePanelScreenScroll` for closed-panel scroll memory and
  the overlay scrollbar. The home screen may provide its own retained-position
  callback through the same hook.
- Seed and brush parameter editors render definitions with the store-free
  `SeedParameterControls`; store-specific wrappers own preview and mutation
  behavior.
- Pattern cards and selection-capture drafts share the store-free
  `PatternProperties` grid. `PatternPreview` can omit transform controls for a
  read-only draft. Pattern capture uses the ordinary anchored popover foundation,
  with a stable header control ID and a fresh draft on each opening. The same
  popover is available from My patterns (`+ Add`) and the main panel's Pattern
  Catalog shortcut (icon only). Its persistent Refresh action replaces the draft
  only after a successful readback, retaining the name and previous preview while
  capturing or on failure; Save always uses the displayed draft.
- Pattern cards keep caller-specific actions on one row. Locally saved patterns
  add a trailing overflow button; its anchored dialog uses `ControlPopover` for
  the action list and switches in place to rename or delete confirmation. Cancel
  returns to the list, while Escape/outside dismissal discards unsaved editing.
- Selection's section overflow and canvas context menu share
  `SelectionActionsContent`. Add to patterns switches the current dialog to the
  Patterns-owned `UserPatternCaptureForm`; opening the action list does not
  capture. The section's dimensions/count summary and image reuse one preview
  conversion, retaining the last capture during edits without a duplicate legend.
- The shared Export section follows Snapshots on both home screens. It shows
  Image with a compact View / Selection segment and actual output pixel dimensions
  above one Format / Quality / Save row. Selection is available for a flat-grid
  selection; losing that selection returns the area to View. PNG is
  the default and shows Lossless in the quality slot; JPEG/WebP show a remembered
  percentage, initially 95. Only formats supported by native encoding are offered.
  Its collapsed-header action uses the selected area, format and quality.
  The selection action menu's Save PNG command exports Selection/PNG without
  changing those panel preferences. Export
  feedback uses the existing notification center. See
  `src/simulation/export/README.md` for the capture contract.
