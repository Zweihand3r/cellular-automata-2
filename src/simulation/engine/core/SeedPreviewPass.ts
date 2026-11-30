import {
  DataTexture,
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
  type Texture,
} from 'three';
import type { SeedAgeStampRamp } from '../../../constants/seedOptions';
import type { TrailOnset } from '../../../constants/visualLayers';
import { createSeedSourceData } from '../../seeding/seedData';
import { imageSeedUsesAge } from '../../seeding/imageSeedData';
import { getSeedSourceLineageEncoding } from '../../seeding/seedLineages';
import {
  getPatternDefinition,
  patternHasRefractoryStates,
} from '../../patterns/patternCatalog';
import { getPatternDocumentedRule } from '../../patterns/patternRules';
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
    inspectionMode: 'age',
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

  get isVisible() {
    return this.previewOverlay.visible && this.previewOverlay.source !== null;
  }

  setPreviewOverlay(previewOverlay: SeedPreviewOverlay) {
    this.previewOverlay = {
      inspectionMode: previewOverlay.inspectionMode,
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

    const source = this.previewOverlay.source;
    const inspectionMode = getEffectiveInspectionMode(
      source,
      this.previewOverlay.inspectionMode,
    );
    const previewStateCount = getPreviewStateCount(
      source,
      visualSettings.stateCount,
      inspectionMode,
    );
    this.ensureSeedTexture(visualSettings, previewStateCount);
    this.materials.seedPreview.uniforms.sourceTexture.value = sourceTexture;
    this.materials.seedPreview.uniforms.seedTexture.value = this.seedTexture;
    this.syncFragmentShader(source);
    this.materials.seedPreview.uniforms.showAgeStamp.value =
      source.type === 'image'
        ? imageSeedUsesAge(source.settings.interpretation)
        : source.settings.ageStampMode !== 'none';
    this.materials.seedPreview.uniforms.showRefractoryStates.value =
      source.type === 'fixed-pattern'
      && inspectionMode === 'refractory';
    this.materials.seedPreview.uniforms.stateCount.value =
      previewStateCount;
    this.resources.renderMaterial(this.materials.seedPreview);

    return true;
  }

  dispose() {
    this.clearSeedTexture();
  }

  private ensureSeedTexture(
    visualSettings: EngineVisualSettings,
    stateCount: number,
  ) {
    const source = this.previewOverlay.source;

    if (!source) {
      return;
    }

    const nextKey = createSeedTextureKey({
      ageStep: visualSettings.ageGradient.ageStep,
      height: this.targets.height,
      source,
      stateCount,
      trailLength: visualSettings.trailLength,
      trailLoop: visualSettings.trailLoop,
      trailOnset: visualSettings.trailOnset,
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
      stateCount,
      trailLength: visualSettings.trailLength,
      trailLoop: visualSettings.trailLoop,
      trailOnset: visualSettings.trailOnset,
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

function getEffectiveInspectionMode(
  source: NonNullable<SeedPreviewOverlay['source']>,
  requestedMode: SeedPreviewOverlay['inspectionMode'],
): SeedPreviewOverlay['inspectionMode'] {
  return source.type === 'fixed-pattern'
    && requestedMode === 'refractory'
    && patternHasRefractoryStates(source.settings.patternId)
    ? 'refractory'
    : 'age';
}

function getPreviewStateCount(
  source: NonNullable<SeedPreviewOverlay['source']>,
  activeStateCount: number,
  inspectionMode: SeedPreviewOverlay['inspectionMode'],
) {
  if (
    source.type !== 'fixed-pattern'
    || inspectionMode !== 'refractory'
  ) {
    return activeStateCount;
  }

  return getPatternDocumentedRule(
    getPatternDefinition(source.settings.patternId),
  ).stateCount;
}

function createSeedTextureKey({
  ageStep,
  height,
  source,
  stateCount,
  trailLength,
  trailLoop,
  trailOnset,
  width,
}: {
  ageStep: number;
  height: number;
  source: NonNullable<SeedPreviewOverlay['source']>;
  stateCount: number;
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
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
      ...seedAgeStampRampKey(source.settings.ageStampRamp),
      source.settings.seedValue,
      source.settings.patternId,
      stateCount,
      trailLength,
      trailLoop ? 1 : 0,
      trailOnset,
      source.settings.transform.rotation,
      source.settings.transform.reflected ? 1 : 0,
      source.settings.placement.mode,
      source.settings.placement.xOffset,
      source.settings.placement.yOffset,
      source.settings.placement.columns,
      source.settings.placement.rows,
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
    ...seedAgeStampRampKey(source.settings.ageStampRamp),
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

function seedAgeStampRampKey(ramp: SeedAgeStampRamp) {
  return [ramp.range, ramp.repeats, ramp.reverse ? 1 : 0];
}
