import type { SeedPreset } from './seedTypes';

export const SEED_PRESETS: SeedPreset[] = [
  {
    id: 'static-random',
    name: 'Static Random',
    family: 'Random',
    patternId: 'random',
    parameters: { density: 34 },
  },
  {
    id: 'sparse-random',
    name: 'Sparse Random',
    family: 'Random',
    patternId: 'random',
    parameters: { density: 16 },
  },
  {
    id: 'soft-clusters',
    name: 'Soft Clusters',
    family: 'Random',
    patternId: 'clustered-noise',
    parameters: { density: 46, scale: 10 },
  },
  {
    id: 'vertical-bars',
    name: 'Vertical Bars',
    family: 'Lines',
    patternId: 'lines',
    parameters: { direction: 'vertical', spacing: 6, thickness: 2, offset: 0 },
  },
  {
    id: 'diagonal-bands',
    name: 'Diagonal Bands',
    family: 'Lines',
    patternId: 'lines',
    parameters: { direction: 'diagonal', spacing: 8, thickness: 2, offset: 0 },
  },
  {
    id: 'wrapped-interference',
    name: 'Wrapped Interference',
    family: 'Lines',
    patternId: 'lines',
    parameters: { direction: 'wrapped', lineLength: 5, gap: 7, thickness: 1 },
  },
  {
    id: 'fine-mesh',
    name: 'Fine Mesh',
    family: 'Lattice',
    patternId: 'mesh',
    parameters: { xSpacing: 8, ySpacing: 8, xThickness: 1, yThickness: 1 },
  },
  {
    id: 'checker-blocks',
    name: 'Checker Blocks',
    family: 'Lattice',
    patternId: 'checkered',
    parameters: { cellWidth: 5, cellHeight: 5 },
  },
  {
    id: 'center-frame',
    name: 'Center Frame',
    family: 'Geometry',
    patternId: 'rectangle-frame',
    parameters: { width: 64, height: 48, thickness: 1, xOffset: 0, yOffset: 0 },
  },
  {
    id: 'center-cross',
    name: 'Center Cross',
    family: 'Geometry',
    patternId: 'cross',
    parameters: { xOffset: 0, yOffset: 0, width: 1, height: 1 },
  },
];
