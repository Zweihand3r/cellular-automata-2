import {
  DataTexture,
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
  type Texture,
} from 'three';
import { createSeedSourceData } from '../../seeding/seedData';
import { imageSeedUsesAge } from '../../seeding/imageSeedData';
import { getSeedSourceLineageEncoding } from '../../seeding/seedLineages';
import { getSeedPreviewFragmentShader } from '../../shaders/seedPreviewFragment';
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
    source: null,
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
      source: previewOverlay.source,
    };

    if (!previewOverlay.visible) {
      this.clearSeedTexture();
    }
  }

  render(sourceTexture: Texture, visualSettings: EngineVisualSettings) {
    if (!this.previewOverlay.visible || !this.previewOverlay.source) {
      return false;
    }

    this.ensureSeedTexture(visualSettings);
    this.materials.seedPreview.uniforms.sourceTexture.value = sourceTexture;
    this.materials.seedPreview.uniforms.seedTexture.value = this.seedTexture;
    const source = this.previewOverlay.source;
    this.syncFragmentShader(source);
    this.materials.seedPreview.uniforms.showAgeStamp.value =
      source.type === 'image'
        ? imageSeedUsesAge(source.settings.interpretation)
        : source.settings.ageStampMode !== 'none';
    this.resources.renderMaterial(this.materials.seedPreview);

    return true;
  }

  dispose() {
    this.clearSeedTexture();
  }

  private ensureSeedTexture(visualSettings: EngineVisualSettings) {
    const source = this.previewOverlay.source;

    if (!source) {
      return;
    }

    const nextKey = createSeedTextureKey({
      ageStep: visualSettings.ageGradient.ageStep,
      height: this.targets.height,
      source,
      stateCount: visualSettings.stateCount,
      width: this.targets.width,
    });

    if (nextKey === this.seedTextureKey) {
      return;
    }

    this.clearSeedTexture();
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
      source,
      stateCount: visualSettings.stateCount,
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

  private syncFragmentShader(
    source: NonNullable<SeedPreviewOverlay['source']>,
  ) {
    const fragmentShader = getSeedPreviewFragmentShader(
      getSeedSourceLineageEncoding(source),
    );

    if (this.materials.seedPreview.fragmentShader === fragmentShader) {
      return;
    }

    this.materials.seedPreview.fragmentShader = fragmentShader;
    this.materials.seedPreview.needsUpdate = true;
  }
}

function createSeedTextureKey({
  ageStep,
  height,
  source,
  stateCount,
  width,
}: {
  ageStep: number;
  height: number;
  source: NonNullable<SeedPreviewOverlay['source']>;
  stateCount: number;
  width: number;
}) {
  if (source.type === 'image') {
    return [
      width,
      height,
      ageStep,
      source.lineageIds.join(','),
      source.asset.revision,
      source.settings.fit,
      source.settings.interpretation,
      source.settings.maskSource,
      source.settings.threshold,
      source.settings.inverted,
    ].join('|');
  }

  if (source.type === 'fixed-pattern') {
    return [
      width,
      height,
      ageStep,
      source.lineageIds.join(','),
      source.settings.ageStampMode,
      source.settings.seedValue,
      source.settings.patternId,
      stateCount,
      source.settings.transform.rotation,
      source.settings.transform.reflected ? 1 : 0,
      source.settings.placement.mode,
      source.settings.placement.xOffset,
      source.settings.placement.yOffset,
      source.settings.placement.tileAreaWidth,
      source.settings.placement.tileAreaHeight,
      source.settings.placement.gapX,
      source.settings.placement.gapY,
    ].join('|');
  }

  return [
    width,
    height,
    ageStep,
    source.lineageIds.join(','),
    source.settings.ageStampMode,
    source.settings.inverted,
    source.settings.patternId,
    source.settings.region.width,
    source.settings.region.height,
    source.settings.region.xOffset,
    source.settings.region.yOffset,
    source.settings.seedValue,
    ...Object.entries(source.settings.parameters)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([id, value]) => `${id}:${value}`),
  ].join('|');
}
