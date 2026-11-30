# Cellular Automata 2

A generative art instrument built on cellular automata. Pick or generate a
rule, seed the grid, paint into it while it runs, and shape how it looks with
lifecycle colors, palettes, and lighting. Everything runs on the GPU in the
browser.

**Live:** https://zweihand3r.github.io/cellular-automata-2/

## Features

- **Three ways to view a simulation.** A flat 2D grid; 2.5D, which wraps the
  same live simulation onto a Plane or Planet surface; and a native 3D volume
  automaton with its own rules.
- **Rules beyond Life.** Birth/survival/generations rules, a range of
  neighbourhoods, per-region rules, a preset catalogue, and a rule generator.
- **Seeding and brushes.** Procedural, image-based, and fixed-pattern seeds, a
  pattern catalogue, and brushes that stamp cells into a running simulation.
- **Visual styling.** Lifecycle and lineage coloring, gradient and palette
  families, layered visual profiles, and surface lighting, shadows, and
  atmosphere.
- **Randomizer.** Generate new rules, seeds, and looks, with locks for anything
  you want to keep.
- **Snapshots and export.** Save and restore complete configurations, export
  images, and record video or selection GIFs.

## Requirements

A recent desktop browser with WebGL 2. Larger grids and the 3D volume need a
reasonably capable GPU.

## Running locally

```sh
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite development server at http://localhost:5173 |
| `npm run lint` | ESLint |
| `npm run build` | TypeScript project build and Vite production bundle |
| `npm run preview` | Preview the built bundle |

## Project structure

Built with React, TypeScript, Zustand, Three.js, and custom shader passes.
React owns configuration; the simulation and rendering engines own live cells
and GPU resources. [ARCHITECTURE.md](ARCHITECTURE.md) maps each subsystem to the
README that documents it.
