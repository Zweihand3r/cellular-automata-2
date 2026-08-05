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

- Anchored portal popovers use `useAnchoredPopover` for positioning,
  dismissal, Escape handling, and focus restoration.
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
