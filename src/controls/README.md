# Control UI conventions

Controls use React/TypeScript and component-owned CSS. Configuration and
commands belong to [state](../state/README.md); rendering belongs to
[simulation](../simulation/README.md).

## Component boundaries

| Directory | Responsibility |
| --- | --- |
| [components/ui](components/ui/) | Generic interaction/display widgets; no domain/instrument dependencies. UI-owned state such as the color picker is allowed |
| [components/layout](components/layout/) | Panel, section, row structure and its UI state |
| [components/domain](components/domain/) | Reusable controls grouped by instrument concept |
| [screens](screens/), [sections](sections/), [volume](volume/) | Screen/section composition and store-connected wrappers |

Dependency flow is screens/sections -> domain -> layout/ui. Generic UI must not
import domain code. Sections subscribe to their relevant stores instead of
passing broad state/action bags through panel shells. Keep persistent toolbar
navigation and close controls in the shell.

Components are not memoized, so every subscription re-renders its whole
subtree. Keep screens that compose sections subscription-light (derive a
child's display data inside that child), and select individual fields, or
several with `useShallow`, never a whole store.

Use `XSectionView` for a complete store-free section, `XSection` or
`VolumeXSection` for connected wrappers, `XControls` for container-free
content, and `XSectionShell` for an arbitrary-content container/header.

## Interaction primitives

Normal content uses unprefixed names; compact surfaces use names containing
`Toolbar`. Share behavior through hooks or `*Trigger` components and expose
thin named wrappers instead of public normal/toolbar variant props.

- `PresetMenu`/`ToolbarPresetMenu` and their Visual counterparts share content,
  tooltips, and navigation. Normal selection restores focus; toolbar pointer
  selection may close without focus return, while keyboard selection restores it.
- `useControlTooltip` owns ref merging and ordinary hover/focus lifecycle.
  Dismiss before click/context actions, on leave/blur, and when disabled.
  `Button` keeps native title unless input hints require a custom tooltip;
  `ToolbarButton` uses its resolved custom title with native fallback where
  appropriate. Warning, overflow, preset-item, and status tooltips stay specialized.
- `PopoverTrigger`, normally through `PopoverButton` or
  `ToolbarPopoverButton`, owns anchored dialogs: portals, positioning,
  dismissal, focus return, disabled handling, and ARIA. Custom triggers must
  forward every supplied ref, handler, state, and ARIA value.
- Direct `useAnchoredPopover` is reserved for specialized interactions:
  ColorPicker's commit/cancel lifecycle and Select/Picker's listbox behavior.
  `PointPopover` reuses the foundation for pointer anchors; its focus-return
  element is not an inside-click target.
- Long option lists pass `searchLabel` to `Select` (and so `SummarySelect`
  and `ToolbarSelect`): the menu gains a search field that keeps focus and
  drives the list (arrows, Enter, Escape). Typing on the closed trigger does
  not open it, because single-key app shortcuts would fire as well. Matching
  ignores case and punctuation and needs
  every term in the label or the option's `keywords`. Rule preset selects
  match name, B/S/C notation, subtitle, family, and traits; the Rule
  configuration list adds the same search plus a filter popover, with its
  catalogue source as a compact select in the Presets header. Use
  `Picker` when the surface needs filters or other controls.
- `ToolbarSelect` is the compact select. Select triggers size to content:
  feature CSS must not add fixed width or min-width to Select, ToolbarSelect,
  SummarySelect, or other select triggers.
- `NavigationButton` opens a nested panel screen (editors, designers, the
  catalogue, snapshots, shortcuts): primary text and icons, a soft inset
  primary glow, and a trailing chevron, over the neutral fill and border.
  Avoid a flat primary fill, which reads as a pressed toggle, and the filled
  primary variant, which stays for main actions like Play and Save.
- `ToolbarOptionPanelButton` navigates to replacement inline content and
  unmounts. It does not advertise dialog ARIA; activation detail controls
  keyboard focus. `ButtonGroup` defaults to div; use `as="span"` inside headings.
- `ExpandingToolbarRadioControl` shares horizontal expansion, radio selection,
  keyboard navigation, and focus return. Right-click options open context
  without selecting and close the expansion first.
  `ExpandingToolbarActionControl` handles one-shot commands: no selected state
  or context menu, and arrow keys move focus without acting.

Visible labels, titles, and tooltips use sentence case ("Cell sizing",
"Configure locks"). Feature names (Seed Designer, Brush Designer),
neighbourhood names, and preset names keep their capitals.

Provide accessible labels and correct pressed/selected/expanded state with
native keyboard activation. Escape/explicit dismissal returns focus; outside
pointer/focus dismissal leaves it at the user's destination. Specialized
interaction contracts stay in their owning controls.

Header controls need stable descriptive IDs for layout animation. Put compact
selects/non-icon triggers first, then a contiguous icon group when visibility
allows. `usePanelScreenScroll` owns screen scroll memory and overlay scrollbars.

## Shared feature surfaces

- [Scene controls](sections/scene/README.md) own Home/editor row composition and
  surface visibility; [camera](../simulation/camera/README.md) owns navigation
  semantics. CameraSectionView and the fly tuning controls are shared with
  Volume; there is no Normal/Fly mode control, since flight is hold-right-click.
- Volume's Scene section mirrors 2.5D Scene for presentation-only settings:
  Palette/Clay color, Ground with Lift, Shadows, and bounds. Clay reuses the
  store-free `SceneClayToolbarToggleView` and `SceneClayNoteView`. World shape
  stays in Grid because it masks simulation cells and gates Wrap; palettes and
  Background stay in Visual.
- Grid shortcuts and image-resolution choices reuse
  [gridResolutionPresets.ts](components/domain/grid/gridResolutionPresets.ts).
  Suggestions never resize a Manual grid until selected. Cell sizing's 16px
  recommendation uses viewport-derived Fit dimensions, independent of zoom.
- `CellMotionProfileControls`, `CellMotionCurveEditor`, and thumbnails share
  [cellMotionCurve.ts](components/domain/visual/cellMotionCurve.ts). Keep their
  CPU `cellSizingFactor` samples identical to
  [shader curves](../simulation/shaders/cellSizing.ts).
- Seed/brush parameter editors share store-free `SeedParameterControls`;
  wrappers own preview/application. [Randomizer screen notes](screens/randomizer/README.md)
  describe lock presentation.
- Pattern cards and capture drafts share `PatternProperties`/`PatternPreview`.
  `UserPatternCaptureForm` is shared by catalogue/selection entry points; its
  capture/save contract belongs to [patterns](../simulation/patterns/README.md).
- Selection section/canvas actions share `SelectionActionsContent`;
  [selection](../simulation/selection/README.md) owns tool/readback behavior.
  The shared Export section uses [export actions](../simulation/export/README.md).
- Keyboard shortcuts are one typed list,
  [instrumentKeymap.ts](../app/shortcuts/instrumentKeymap.ts), which drives
  both the handler and the Shortcuts screen. Add or change a binding there,
  never in a component; key hints in titles use `getShortcutText`.
- Keymap conventions: plain keys act; Shift gives a variant of the same key
  (listed under it); Ctrl/Cmd is history and files; Alt is brush shapes and
  recording. The number row has three sets that never touch cells: plain =
  composition, Shift = neighbourhood, Alt = brush shape. Q/W/E reroll rule,
  seed, and visuals (toolbar order) and R rolls all three. Frequent keys stay
  on the left hand. Q/W/E, digits, brackets, punctuation, and Alt combinations
  match physical keys; other letters match the typed character.
- The Shortcuts screen has 2D/2.5D/3D tabs (defaulting to the current view),
  search, and a fixed group order. Variants follow their main key unindented
  with a muted label; groups are divided; Shift shows as ⇧; key sets
  such as `[ ]` are separate chips. The number row is a grid with digits as rows and
  modifier sets as columns.

## Styling

A component owns its introduced classes in adjacent CSS and imports that CSS
itself. Composition-only components need no empty stylesheet. Parents may
position a child's root; children own internal appearance/states. Extract
repeated markup/styles into shared components before copying selectors.

[index.css](../index.css) owns theme tokens, resets, inheritance, selection,
and native scrollbars. [App.css](../App.css) owns the app shell. Bare element
appearance belongs only in resets; scope interactive appearance to component
roots. Qualify modifiers (`.custom-select.is-open`), keep specificity low,
avoid parent-panel/import-order dependencies and `!important`. Dynamic colors,
dimensions, gradients, and portal positions may use CSS custom properties.

## Verification

For substantial UI changes, run lint/build and whitespace checks. Relevant
manual coverage includes floating/docked panels, narrow layouts, affected
screens, keyboard/focus/disabled states, popovers, scrolling, and theme colors.
Follow [AGENTS.md](../../AGENTS.md) for browser authorization and server ownership.
