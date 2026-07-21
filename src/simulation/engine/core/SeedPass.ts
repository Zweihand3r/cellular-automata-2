import {
  DataTexture,
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
} from 'three';
import { createSeedData } from '../../seeding/seedData';
import type { SeedSettings } from '../../seeding/seedTypes';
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
    seedSettings: SeedSettings,
    visualSettings: EngineVisualSettings,
    lineageIds: readonly number[],
  ) {
    this.targets.clearStateTarget(this.resources, this.targets.writeTarget);
    const seed = createSeedData({
      ageStep: visualSettings.ageGradient.ageStep,
      bounds: {
        x: 0,
        y: 0,
        width: this.targets.width,
        height: this.targets.height,
      },
      gridMetrics: {
        columns: this.targets.width,
        rows: this.targets.height,
        cellSize: this.cellSize,
        autoColumns: this.targets.width,
        autoRows: this.targets.height,
        maxColumns: this.targets.width,
        maxRows: this.targets.height,
      },
      lineageIds,
      settings: seedSettings,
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
    this.resources.renderer.setRenderTarget(null);
    seedTexture.dispose();
  }
}
