import {
  DataTexture,
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
  type Texture,
} from 'three';
import { createSeedData } from '../../seeding/seedData';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type { EngineVisualSettings, SeedPreviewOverlay } from '../engineTypes';

export class SeedPreviewPass {
  private readonly resources: EngineResources;
  private readonly targets: EngineTargets;
  private readonly materials: EngineMaterials;
  private readonly cellSize: number;
  private seedTexture: DataTexture | null = null;
  private seedTextureKey: string | null = null;
  private previewOverlay: SeedPreviewOverlay = {
    visible: false,
    lineageIds: [0],
    settings: null,
  };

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

  setPreviewOverlay(previewOverlay: SeedPreviewOverlay) {
    this.previewOverlay = {
      visible: previewOverlay.visible,
      lineageIds: [...previewOverlay.lineageIds],
      settings: previewOverlay.settings,
    };

    if (!previewOverlay.visible) {
      this.clearSeedTexture();
    }
  }

  render(sourceTexture: Texture, visualSettings: EngineVisualSettings) {
    if (!this.previewOverlay.visible || !this.previewOverlay.settings) {
      return false;
    }

    this.ensureSeedTexture(visualSettings);
    this.materials.seedPreview.uniforms.sourceTexture.value = sourceTexture;
    this.materials.seedPreview.uniforms.seedTexture.value = this.seedTexture;
    this.materials.seedPreview.uniforms.showAgeStamp.value =
      this.previewOverlay.settings.ageStampMode !== 'none';
    this.resources.renderMaterial(this.materials.seedPreview);

    return true;
  }

  dispose() {
    this.clearSeedTexture();
  }

  private ensureSeedTexture(visualSettings: EngineVisualSettings) {
    const settings = this.previewOverlay.settings;

    if (!settings) {
      return;
    }

    const nextKey = createSeedTextureKey({
      ageStep: visualSettings.ageGradient.ageStep,
      height: this.targets.height,
      lineageIds: this.previewOverlay.lineageIds,
      settings,
      width: this.targets.width,
    });

    if (nextKey === this.seedTextureKey) {
      return;
    }

    this.clearSeedTexture();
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
      lineageIds: this.previewOverlay.lineageIds,
      settings,
    });
    this.seedTexture = new DataTexture(
      seed,
      this.targets.width,
      this.targets.height,
      RGBAFormat,
      UnsignedByteType,
    );
    this.seedTexture.magFilter = NearestFilter;
    this.seedTexture.minFilter = NearestFilter;
    this.seedTexture.needsUpdate = true;
    this.seedTextureKey = nextKey;
  }

  private clearSeedTexture() {
    this.seedTexture?.dispose();
    this.seedTexture = null;
    this.seedTextureKey = null;
  }
}

function createSeedTextureKey({
  ageStep,
  height,
  lineageIds,
  settings,
  width,
}: {
  ageStep: number;
  height: number;
  lineageIds: readonly number[];
  settings: NonNullable<SeedPreviewOverlay['settings']>;
  width: number;
}) {
  return [
    width,
    height,
    ageStep,
    lineageIds.join(','),
    settings.ageStampMode,
    settings.patternId,
    settings.seedValue,
    ...(settings.transforms ?? []).map((transform) => `transform:${transform}`),
    ...Object.entries(settings.parameters)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([id, value]) => `${id}:${value}`),
  ].join('|');
}
