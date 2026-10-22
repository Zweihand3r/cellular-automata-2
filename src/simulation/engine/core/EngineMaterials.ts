import { DataTexture, ShaderMaterial, Texture, Vector2 } from 'three';
import type { DisplayMode } from '../../../constants/displayModes';
import {
  SELECTION_RESIZE_HANDLE_INSET_PX,
  SELECTION_RESIZE_HANDLE_SIZE_PX,
  SELECTION_RESIZE_HANDLE_STROKE_PX,
} from '../../../constants/selection';
import type { NeighborhoodRuleMasks } from '../../rules/ruleNeighborhood';
import type { RuleSplitSelector } from '../../rules/ruleSplit';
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
import { selectionOverlayFragmentShader } from '../../shaders/selectionOverlayFragment';
import { getRegionOutlineFragmentShader } from '../../shaders/regionOutline';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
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
import { getRegionalRuleStateCountSelectorKind } from '../ruleSplitConfiguration';
import {
  createGradientColorUniforms,
  createGradientPositionUniforms,
  createLineageColorUniforms,
  createVector,
} from './engineUniforms';
import {
  applyRuleSplitSelectorUniforms,
  createRuleSplitSelectorMaterialUniforms,
} from './ruleSplitUniforms';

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
  readonly selectionOverlay: ShaderMaterial;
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
    const regionSelectorKind = getRuleSplitSelectorShaderKind(
      ruleSplitSettings.selector,
    );
    const regionalStateCountSelectorKind = getRegionalRuleStateCountSelectorKind(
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
        ...createRuleSplitSelectorMaterialUniforms(ruleSplitSettings.selector),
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
        regionalStateCountSelectorKind,
      ),
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        gridSize: { value: gridSize.clone() },
        secondaryStateCount: {
          value: ruleSplitSettings.secondaryRuleMasks.stateCount,
        },
        ...createRuleSplitSelectorMaterialUniforms(ruleSplitSettings.selector),
        cellSizingEnabled: {
          value: visualSettings.outputMode === 'composed'
            && visualSettings.cellSizingEnabled && displayMode !== 'planet',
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
      fragmentShader: getBrushFragmentShader(
        regionalStateCountSelectorKind,
      ),
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        brushMaskTexture: { value: emptyMaskTexture },
        gridSize: { value: gridSize.clone() },
        stateCount: { value: ruleMasks.stateCount },
        secondaryStateCount: {
          value: ruleSplitSettings.secondaryRuleMasks.stateCount,
        },
        ...createRuleSplitSelectorMaterialUniforms(ruleSplitSettings.selector),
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
        regionalStateCountSelectorKind,
      ),
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        gridSize: { value: gridSize.clone() },
        stateCount: { value: ruleMasks.stateCount },
        secondaryStateCount: {
          value: ruleSplitSettings.secondaryRuleMasks.stateCount,
        },
        ...createRuleSplitSelectorMaterialUniforms(ruleSplitSettings.selector),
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
    this.selectionOverlay = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: selectionOverlayFragmentShader,
      uniforms: {
        gridSize: { value: gridSize.clone() },
        selectionMin: { value: new Vector2(0, 0) },
        selectionSize: { value: new Vector2(1, 1) },
        resizeHandleVisible: { value: false },
        resizeHandleSize: { value: SELECTION_RESIZE_HANDLE_SIZE_PX },
        resizeHandleInset: { value: SELECTION_RESIZE_HANDLE_INSET_PX },
        resizeHandleStroke: { value: SELECTION_RESIZE_HANDLE_STROKE_PX },
        viewportOrigin: { value: viewportOrigin.clone() },
        viewportZoom: { value: viewportZoom },
        fittedScale: { value: new Vector2(1, 1) },
      },
      depthTest: false,
      depthWrite: false,
      transparent: true,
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
      fragmentShader: getRegionOutlineFragmentShader(regionSelectorKind),
      uniforms: {
        gridSize: { value: gridSize.clone() },
        fittedScale: { value: new Vector2(1, 1) },
        viewportOrigin: { value: viewportOrigin.clone() },
        viewportZoom: { value: viewportZoom },
        useViewportTransform: { value: 1 },
        regionAColor: { value: createVector(regionOverlaySettings.regionAColor) },
        regionBColor: { value: createVector(regionOverlaySettings.regionBColor) },
        ...createRuleSplitSelectorMaterialUniforms(ruleSplitSettings.selector),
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
    this.selectionOverlay.uniforms.gridSize.value.set(width, height);
    this.seedPreview.uniforms.gridSize.value.set(width, height);
    this.glow.uniforms.gridSize.value.set(width, height);
    this.regionOutline.uniforms.gridSize.value.set(width, height);
    this.texture.uniforms.gridSize.value.set(width, height);
  }

  setRuleSplitSelector(selector: RuleSplitSelector) {
    for (const material of [
      this.step,
      this.display,
      this.brush,
      this.stateCountMutation,
      this.regionOutline,
    ]) {
      applyRuleSplitSelectorUniforms(material, selector);
    }

    const regionOutlineFragmentShader = getRegionOutlineFragmentShader(
      getRuleSplitSelectorShaderKind(selector),
    );

    if (this.regionOutline.fragmentShader !== regionOutlineFragmentShader) {
      this.regionOutline.fragmentShader = regionOutlineFragmentShader;
      this.regionOutline.needsUpdate = true;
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
    this.selectionOverlay.dispose();
    this.seedPreview.dispose();
    this.glow.dispose();
    this.persistence.dispose();
    this.regionOutline.dispose();
    this.texture.dispose();
    this.fittedTexture.dispose();
  }
}
