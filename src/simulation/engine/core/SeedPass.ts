import {
  DataTexture,
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
} from 'three';
import { createSeedSourceData } from '../../seeding/seedData';
import type { SeedSource } from '../../seeding/seedTypes';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type { EngineVisualSettings } from '../engineTypes';

export class SeedPass {
  private readonly resources: EngineResources;
  private readonly targets: EngineTargets;
  private readonly materials: EngineMaterials;
  private readonly cellSize: number;

  constructor(
    resources: EngineResources,
    targets: EngineTargets,
    materials: EngineMaterials,
    cellSize: number,
  ) {
    this.resources = resources;
    this.targets = targets;
    this.materials = materials;
    this.cellSize = cellSize;
  }

  applySeed(
    seedSource: SeedSource,
    visualSettings: EngineVisualSettings,
  ) {
    this.targets.clearStateTarget(this.resources, this.targets.writeTarget);
    const seed = createSeedSourceData({
      ageStep: visualSettings.ageGradient.ageStep,
      gridMetrics: {
        columns: this.targets.width,
        rows: this.targets.height,
        cellSize: this.cellSize,
        autoColumns: this.targets.width,
        autoRows: this.targets.height,
        maxColumns: this.targets.width,
        maxRows: this.targets.height,
      },
      source: seedSource,
      stateCount: visualSettings.stateCount,
      trailLength: visualSettings.trailLength,
      trailLoop: visualSettings.trailLoop,
      trailOnset: visualSettings.trailOnset,
    });
    const seedTexture = new DataTexture(
      seed,
      this.targets.width,
      this.targets.height,
      RGBAFormat,
      UnsignedByteType,
    );
    seedTexture.magFilter = NearestFilter;
    seedTexture.minFilter = NearestFilter;
    seedTexture.needsUpdate = true;

    this.materials.copy.uniforms.sourceTexture.value = seedTexture;
    this.resources.renderMaterial(this.materials.copy, this.targets.readTarget);
    this.targets.markStateChanged();
    this.resources.renderer.setRenderTarget(null);
    seedTexture.dispose();
  }
}
