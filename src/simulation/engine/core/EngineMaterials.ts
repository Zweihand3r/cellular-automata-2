import { DataTexture, ShaderMaterial, Texture, Vector2 } from 'three';
import type { DisplayMode } from '../../../constants/displayModes';
import type { NeighborhoodRuleMasks } from '../../rules/ruleNeighborhood';
import {
  getRuleSplitLineNormal,
  type RuleSplitSelector,
} from '../../rules/ruleSplit';
import { getBrushFragmentShader } from '../../shaders/brushFragment';
import { canvasTransformFragmentShader } from '../../shaders/canvasTransformFragment';
import { copyFragmentShader } from '../../shaders/copyFragment';
import { getDisplayFragmentShader } from '../../shaders/displayFragment';
import {
  cellShapeToUniform,
  cellSizingModeToUniform,
} from '../../shaders/cellSizing';
import { fitTextureFragmentShader } from '../../shaders/fitTextureFragment';
import { fullscreenVertexShader } from '../../shaders/fullscreenVertex';
import { glowFragmentShader } from '../../shaders/glowFragment';
import { lineageMutationFragmentShader } from '../../shaders/lineageMutationFragment';
import { previewOverlayFragmentShader } from '../../shaders/previewOverlayFragment';
import { regionOutlineFragmentShader } from '../../shaders/regionOutline';
import { getStateCountMutationFragmentShader } from '../../shaders/stateCountMutationFragment';
import { stateTextureDisplayFragmentShader } from '../../shaders/stateTextureDisplayFragment';
import { getSeedPreviewFragmentShader } from '../../shaders/seedPreviewFragment';
import { getRuleStepFragmentShader } from '../../shaders/rules';
import { textureFragmentShader } from '../../shaders/textureFragment';
import { persistenceFragmentShader } from '../../shaders/persistenceFragment';
import { areLivingCellColorsVisible } from '../../../visual/livingCellColors';
import type { EngineTargets } from './EngineTargets';
import type {
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
} from '../engineTypes';
import { usesRegionalRuleStateCount } from '../ruleSplitConfiguration';
import {
  createGradientColorUniforms,
  createGradientPositionUniforms,
  createLineageColorUniforms,
  createVector,
} from './engineUniforms';

const CANVAS_BACKGROUND_COLOR: [number, number, number] = [6 / 255, 7 / 255, 10 / 255];

export type EngineMaterialsOptions = {
  displayMode: DisplayMode;
  targets: EngineTargets;
  emptyMaskTexture: DataTexture;
  wrapGrid: boolean;
  ruleMasks: NeighborhoodRuleMasks;
  ruleSplitSettings: EngineRuleSplitSettings;
  regionOverlaySettings: EngineRegionOverlaySettings;
  visualSettings: EngineVisualSettings;
  viewportOrigin: Vector2;
  viewportZoom: number;
};

export class EngineMaterials {
  readonly copy: ShaderMaterial;
  readonly step: ShaderMaterial;
  readonly display: ShaderMaterial;
  readonly stateTextureDisplay: ShaderMaterial;
  readonly brush: ShaderMaterial;
  readonly canvasTransform: ShaderMaterial;
  readonly stateCountMutation: ShaderMaterial;
  readonly lineageMutation: ShaderMaterial;
  readonly previewOverlay: ShaderMaterial;
  readonly seedPreview: ShaderMaterial;
  readonly glow: ShaderMaterial;
  readonly persistence: ShaderMaterial;
  readonly regionOutline: ShaderMaterial;
  readonly texture: ShaderMaterial;
  readonly fittedTexture: ShaderMaterial;

  constructor({
    displayMode,
    targets,
    emptyMaskTexture,
    wrapGrid,
    ruleMasks,
    ruleSplitSettings,
    regionOverlaySettings,
    visualSettings,
    viewportOrigin,
    viewportZoom,
  }: EngineMaterialsOptions) {
    const gridSize = new Vector2(targets.width, targets.height);
    const liveCellsVisible = areLivingCellColorsVisible({
      ageLayerEnabled: visualSettings.visualLayers.age,
      monoColorEnabled: visualSettings.monoColorEnabled,
    });
    const cellShape = displayMode === 'flat'
      ? cellShapeToUniform(visualSettings.cellShape)
      : 0;
    const ruleSplitLineNormal = getRuleSplitLineNormal(
      ruleSplitSettings.selector,
    );
    const regionalStateCountEnabled = usesRegionalRuleStateCount(
      ruleMasks.stateCount,
      ruleSplitSettings,
    );

    this.copy = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: copyFragmentShader,
      uniforms: {
        sourceTexture: { value: null as Texture | null },
      },
    });
    this.step = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: getRuleStepFragmentShader({
        lineageEncoding: 'indexed',
        lineageRuleStrategy: 'none',
        neighborhoodId: ruleMasks.neighborhoodId,
      }),
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        gridSize: { value: gridSize.clone() },
        wrapGrid: { value: wrapGrid },
        birthMask: { value: ruleMasks.birth },
        secondaryBirthMask: {
          value: ruleSplitSettings.secondaryRuleMasks.birth,
        },
        customNeighborhoodMask: { value: ruleMasks.customNeighborhoodMask },
        survivalMask: { value: ruleMasks.survival },
        secondarySurvivalMask: {
          value: ruleSplitSettings.secondaryRuleMasks.survival,
        },
        secondaryStateCount: {
          value: ruleSplitSettings.secondaryRuleMasks.stateCount,
        },
        ruleSplitLineNormal: {
          value: new Vector2(...ruleSplitLineNormal),
        },
        ruleSplitLinePosition: {
          value: ruleSplitSettings.selector.position,
        },
        ruleSplitBoundary: {
          value: ruleSplitSettings.boundary === 'isolated' ? 1 : 0,
        },
        ageStep: { value: visualSettings.ageGradient.ageStep },
        ageLoop: { value: visualSettings.ageLoop },
        trailStep: { value: visualSettings.trailGradient.ageStep },
        trailLoop: { value: visualSettings.trailLoop },
        trailAfterRefractory: { value: visualSettings.trailOnset === 'after-refractory' },
        stateCount: { value: ruleMasks.stateCount },
        deathLineagesEnabled: { value: visualSettings.deathLineagesEnabled },
        selectedLineageId: { value: 0 },
      },
    });
    this.display = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: getDisplayFragmentShader(
        'none',
        regionalStateCountEnabled ? 'analytic-line' : 'none',
      ),
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        gridSize: { value: gridSize.clone() },
        secondaryStateCount: {
          value: ruleSplitSettings.secondaryRuleMasks.stateCount,
        },
        ruleSplitLineNormal: {
          value: new Vector2(...ruleSplitLineNormal),
        },
        ruleSplitLinePosition: {
          value: ruleSplitSettings.selector.position,
        },
        cellSizingEnabled: {
          value: visualSettings.cellSizingEnabled && displayMode === 'flat',
        },
        livingCellSizingMode: {
          value: cellSizingModeToUniform(visualSettings.cellSizing.living.mode),
        },
        livingCellSizingRange: {
          value: new Vector2(
            visualSettings.cellSizing.living.minFill,
            visualSettings.cellSizing.living.maxFill,
          ),
        },
        refractoryCellSizingMode: {
          value: cellSizingModeToUniform(
            visualSettings.cellSizing.refractory.mode,
          ),
        },
        refractoryCellSizingRange: {
          value: new Vector2(
            visualSettings.cellSizing.refractory.minFill,
            visualSettings.cellSizing.refractory.maxFill,
          ),
        },
        trailCellSizingMode: {
          value: cellSizingModeToUniform(visualSettings.cellSizing.trails.mode),
        },
        trailCellSizingRange: {
          value: new Vector2(
            visualSettings.cellSizing.trails.minFill,
            visualSettings.cellSizing.trails.maxFill,
          ),
        },
        ageLayerEnabled: { value: visualSettings.visualLayers.age },
        liveCellsVisible: { value: liveCellsVisible },
        refractoryLayerEnabled: { value: visualSettings.visualLayers.refractory },
        trailsLayerEnabled: { value: visualSettings.visualLayers.trails },
        trailAfterRefractory: { value: visualSettings.trailOnset === 'after-refractory' },
        deathLineagesEnabled: { value: visualSettings.deathLineagesEnabled },
        lineageMixAmount: { value: visualSettings.lineageMixAmount },
        backgroundColor: { value: createVector(visualSettings.backgroundColor) },
        lineageColors: { value: createLineageColorUniforms(visualSettings.lineageColors) },
        stateCount: { value: visualSettings.stateCount },
        monoColor: { value: createVector(visualSettings.monoColor) },
        ageColors: { value: createGradientColorUniforms(visualSettings.ageGradient) },
        agePositions: { value: createGradientPositionUniforms(visualSettings.ageGradient) },
        ageStopCount: { value: visualSettings.ageGradient.colors.length },
        trailColors: { value: createGradientColorUniforms(visualSettings.trailGradient) },
        trailPositions: { value: createGradientPositionUniforms(visualSettings.trailGradient) },
        trailStopCount: { value: visualSettings.trailGradient.colors.length },
        refractoryColors: {
          value: createGradientColorUniforms(visualSettings.refractoryGradient),
        },
        refractoryPositions: {
          value: createGradientPositionUniforms(visualSettings.refractoryGradient),
        },
        refractoryStopCount: {
          value: visualSettings.refractoryGradient.colors.length,
        },
      },
    });
    this.stateTextureDisplay = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: stateTextureDisplayFragmentShader,
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        backgroundColor: { value: createVector(visualSettings.backgroundColor) },
      },
    });
    this.brush = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: getBrushFragmentShader(regionalStateCountEnabled),
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        brushMaskTexture: { value: emptyMaskTexture },
        gridSize: { value: gridSize.clone() },
        stateCount: { value: ruleMasks.stateCount },
        secondaryStateCount: {
          value: ruleSplitSettings.secondaryRuleMasks.stateCount,
        },
        ruleSplitLineNormal: {
          value: new Vector2(...ruleSplitLineNormal),
        },
        ruleSplitLinePosition: {
          value: ruleSplitSettings.selector.position,
        },
        brushCenter: { value: new Vector2(0, 0) },
        brushMaskSize: { value: new Vector2(1, 1) },
        brushSize: { value: 1 },
        brushStampMode: { value: 0 },
        brushStampPhase: { value: visualSettings.ageGradient.ageStep },
        brushRefractoryState: { value: 0 },
        lineageId: { value: 0 },
        brushOperation: { value: 1 },
        brushShape: { value: 0 },
        brushUseMask: { value: 0 },
      },
    });
    this.canvasTransform = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: canvasTransformFragmentShader,
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        agePhase: { value: visualSettings.ageGradient.ageStep },
        lineageId: { value: 0 },
        transformType: { value: 0 },
      },
    });
    this.stateCountMutation = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: getStateCountMutationFragmentShader(
        regionalStateCountEnabled ? 'analytic-line' : 'none',
      ),
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        gridSize: { value: gridSize.clone() },
        stateCount: { value: ruleMasks.stateCount },
        secondaryStateCount: {
          value: ruleSplitSettings.secondaryRuleMasks.stateCount,
        },
        ruleSplitLineNormal: {
          value: new Vector2(...ruleSplitLineNormal),
        },
        ruleSplitLinePosition: {
          value: ruleSplitSettings.selector.position,
        },
      },
    });
    this.lineageMutation = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: lineageMutationFragmentShader,
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        lineageId: { value: 0 },
        mutationMode: { value: 0 },
      },
    });
    this.previewOverlay = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: previewOverlayFragmentShader,
      uniforms: {
        sourceTexture: { value: targets.persistenceReadTarget.texture },
        previewMaskTexture: { value: emptyMaskTexture },
        gridSize: { value: gridSize.clone() },
        previewCenter: { value: new Vector2(0, 0) },
        previewMaskSize: { value: new Vector2(1, 1) },
        previewSize: { value: 1 },
        previewShape: { value: 0 },
        previewUseMask: { value: 0 },
        viewportOrigin: { value: viewportOrigin.clone() },
        viewportZoom: { value: viewportZoom },
        fittedScale: { value: new Vector2(1, 1) },
        backgroundColor: { value: createVector(CANVAS_BACKGROUND_COLOR) },
        cellBackgroundColor: {
          value: createVector(visualSettings.backgroundColor),
        },
        cellShape: { value: cellShape },
      },
    });
    this.seedPreview = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: getSeedPreviewFragmentShader('indexed'),
      uniforms: {
        sourceTexture: { value: targets.persistenceReadTarget.texture },
        seedTexture: { value: emptyMaskTexture },
        viewportOrigin: { value: viewportOrigin.clone() },
        viewportZoom: { value: viewportZoom },
        fittedScale: { value: new Vector2(1, 1) },
        gridSize: { value: gridSize.clone() },
        backgroundColor: { value: createVector(CANVAS_BACKGROUND_COLOR) },
        cellBackgroundColor: {
          value: createVector(visualSettings.backgroundColor),
        },
        cellShape: { value: cellShape },
        lineageColors: { value: createLineageColorUniforms(visualSettings.lineageColors) },
        baseDim: { value: 0.28 },
        showAgeStamp: { value: false },
        showRefractoryStates: { value: false },
        stateCount: { value: visualSettings.stateCount },
      },
    });
    this.glow = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: glowFragmentShader,
      uniforms: {
        baseTexture: { value: targets.displayTarget.texture },
        stateTexture: { value: targets.readTarget.texture },
        gridSize: { value: gridSize.clone() },
        wrapGrid: { value: wrapGrid },
        glowRadius: { value: visualSettings.glowRadius },
      },
    });
    this.persistence = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: persistenceFragmentShader,
      uniforms: {
        currentTexture: { value: targets.displayTarget.texture },
        previousPersistenceTexture: { value: targets.persistenceReadTarget.texture },
        stateTexture: { value: targets.readTarget.texture },
        backgroundColor: { value: createVector(visualSettings.backgroundColor) },
        persistenceAmount: { value: visualSettings.persistenceAmount },
      },
    });
    this.regionOutline = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: regionOutlineFragmentShader,
      uniforms: {
        fittedScale: { value: new Vector2(1, 1) },
        viewportOrigin: { value: viewportOrigin.clone() },
        viewportZoom: { value: viewportZoom },
        useViewportTransform: { value: 1 },
        regionAColor: { value: createVector(regionOverlaySettings.regionAColor) },
        regionBColor: { value: createVector(regionOverlaySettings.regionBColor) },
        ruleSplitLineNormal: {
          value: new Vector2(...ruleSplitLineNormal),
        },
        ruleSplitLinePosition: {
          value: ruleSplitSettings.selector.position,
        },
      },
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
    this.texture = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: textureFragmentShader,
      uniforms: {
        sourceTexture: { value: targets.persistenceReadTarget.texture },
        viewportOrigin: { value: viewportOrigin.clone() },
        viewportZoom: { value: viewportZoom },
        fittedScale: { value: new Vector2(1, 1) },
        gridSize: { value: gridSize.clone() },
        backgroundColor: { value: createVector(CANVAS_BACKGROUND_COLOR) },
        cellBackgroundColor: {
          value: createVector(visualSettings.backgroundColor),
        },
        cellShape: { value: cellShape },
      },
    });
    this.fittedTexture = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: fitTextureFragmentShader,
      uniforms: {
        sourceTexture: { value: targets.persistenceReadTarget.texture },
        fittedScale: { value: new Vector2(1, 1) },
        backgroundColor: { value: createVector(CANVAS_BACKGROUND_COLOR) },
      },
    });
  }

  setGridSize(width: number, height: number) {
    this.step.uniforms.gridSize.value.set(width, height);
    this.display.uniforms.gridSize.value.set(width, height);
    this.brush.uniforms.gridSize.value.set(width, height);
    this.stateCountMutation.uniforms.gridSize.value.set(width, height);
    this.previewOverlay.uniforms.gridSize.value.set(width, height);
    this.seedPreview.uniforms.gridSize.value.set(width, height);
    this.glow.uniforms.gridSize.value.set(width, height);
    this.texture.uniforms.gridSize.value.set(width, height);
  }

  setRuleSplitSelector(selector: RuleSplitSelector) {
    const [lineNormalX, lineNormalY] = getRuleSplitLineNormal(selector);

    for (const material of [
      this.step,
      this.display,
      this.brush,
      this.stateCountMutation,
      this.regionOutline,
    ]) {
      material.uniforms.ruleSplitLineNormal.value.set(
        lineNormalX,
        lineNormalY,
      );
      material.uniforms.ruleSplitLinePosition.value = selector.position;
    }
  }

  dispose() {
    this.copy.dispose();
    this.step.dispose();
    this.display.dispose();
    this.stateTextureDisplay.dispose();
    this.brush.dispose();
    this.canvasTransform.dispose();
    this.stateCountMutation.dispose();
    this.lineageMutation.dispose();
    this.previewOverlay.dispose();
    this.seedPreview.dispose();
    this.glow.dispose();
    this.persistence.dispose();
    this.regionOutline.dispose();
    this.texture.dispose();
    this.fittedTexture.dispose();
  }
}
