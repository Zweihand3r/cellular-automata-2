# Cellular automata art instrument

A generative art instrument built with React, TypeScript, Zustand, Three.js,
and GPU shader passes. It combines configurable cellular automata rules with
lifecycle colors, lineage, procedural/image/fixed seeds, brush tools, and
reproducible configuration snapshots.

2D is a flat grid; 2.5D presents that same live simulation as Plane or Planet
surfaces. Native 3D is an independent volumetric automaton. The canvas stays
central, with a dismissible control panel.

## Development

Install dependencies with `npm install`. Available commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite development server, normally http://localhost:5173 |
| `npm run lint` | ESLint |
| `npm run build` | TypeScript project build and Vite production bundle |
| `npm run preview` | Preview the built bundle |

The user owns the visible development server. Agents must follow
[AGENTS.md](AGENTS.md) for task scope, server/browser authorization, and checks.

## Application map

[App.tsx](src/App.tsx) selects the 2D or Volume canvas and hosts panel, console,
notifications, theme, and shortcuts. [AutomataCanvas.tsx](src/app/AutomataCanvas.tsx)
and [VolumeAutomataCanvas.tsx](src/app/VolumeAutomataCanvas.tsx) adapt state to
their engine hooks. React owns configuration; engines own live cells and GPU
resources. Current implementation context is maintained in these READMEs:

| Area | Start here |
| --- | --- |
| Store ownership, commands, lifetime, mode routing | [State](src/state/README.md) |
| Cell encoding, lifecycle, lineage, shared GPU rules | [Simulation](src/simulation/README.md) |
| 2D/2.5D engine, grid, viewport, effects, preview integration | [Engine](src/simulation/engine/README.md) |
| Surface geometry/maps, lighting, shadows, atmosphere | [Spatial GPU passes](src/simulation/engine/core/README.md) |
| B/S/C, neighbourhoods, regions, preset identity, rule generation | [Rules](src/simulation/rules/README.md) |
| Procedural/image/fixed seeding and Designer | [Seeding](src/simulation/seeding/README.md) |
| Local masks, state stamps, Stroke/Continuous input | [Brushes](src/simulation/brush/README.md) |
| Runtime catalogue, lazy payloads, captured patterns | [Patterns](src/simulation/patterns/README.md) |
| Cell-space selection, diagnostics, asynchronous readback | [Selection](src/simulation/selection/README.md) |
| Normal/Fly navigation, framing, transitions | [Camera](src/simulation/camera/README.md) |
| Native volumetric simulation and voxels | [Volume](src/simulation/volume/README.md) |
| Color/gradient families, presets, generation context | [Visual generation](src/visual/README.md) |
| Randomizer ownership, weights, eligibility, locks | [Runtime randomizer](src/state/randomizer/README.md) |
| Versioned configuration capture, validation, restore | [Snapshots](src/state/snapshots/README.md) |
| View/Selection image capture, real-time video recording | [Export](src/simulation/export/README.md) |
| IndexedDB user library and byte accounting | [Storage](src/storage/README.md) |
| Component boundaries, interactions, accessibility, CSS | [Controls](src/controls/README.md) |
| Shared Scene rows and conditional surface controls | [Scene controls](src/controls/sections/scene/README.md) |
| Randomizer preferences and lock controls | [Randomizer screen](src/controls/screens/randomizer/README.md) |
| Debug/experimentation commands | [Console](src/app/console/README.md) |

[Constants](src/constants/) hold typed defaults/options/presets.
[Utilities](src/utilities/) hold shared color, gradient, palette, number,
random, and download helpers. Shader implementations stay under
[2D shaders](src/simulation/shaders/) and [Volume shaders](src/simulation/volume/shaders/).

Read the relevant module README and follow its links as needed. Update current
contracts in their owning README when changing behavior. Longer decision notes
can hold supporting rationale, with the current requirement summarized locally.
Historical task records are outside the normal development reading path.

## Rule and pattern research

The [dated research set](docs/ca-rule-pattern-research/README.md) preserves
source pins, evidence, candidate coverage, and promotion history. Consult it
for rule/pattern research; runtime data and current module READMEs define the
implemented catalogue and maintenance contract.
