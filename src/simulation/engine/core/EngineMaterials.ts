import { DataTexture, ShaderMaterial, Texture, Vector2 } from 'three';
import type { RuleMasks } from '../../rules/lifeLikeRule';
import { brushFragmentShader } from '../../shaders/brushFragment';
import { conwayFragmentShader } from '../../shaders/conwayFragment';
import { copyFragmentShader } from '../../shaders/copyFragment';
import { displayFragmentShader } from '../../shaders/displayFragment';
import { fitTextureFragmentShader } from '../../shaders/fitTextureFragment';
import { fullscreenVertexShader } from '../../shaders/fullscreenVertex';
import { glowFragmentShader } from '../../shaders/glowFragment';
import { invertStateFragmentShader } from '../../shaders/invertStateFragment';
import { lineageCleanupFragmentShader } from '../../shaders/lineageCleanupFragment';
import { previewOverlayFragmentShader } from '../../shaders/previewOverlayFragment';
import { textureFragmentShader } from '../../shaders/textureFragment';
import { trailFragmentShader } from '../../shaders/trailFragment';
import type { EngineTargets } from './EngineTargets';
import type { EngineVisualSettings } from '../engineTypes';
import {
  createAgeColorUniforms,
  createAgePositionUniforms,
  createEventColorUniforms,
  createLineageColorUniforms,
  createVector,
} from './engineUniforms';

const CANVAS_BACKGROUND_COLOR: [number, number, number] = [6 / 255, 7 / 255, 10 / 255];

export type EngineMaterialsOptions = {
  targets: EngineTargets;
  emptyMaskTexture: DataTexture;
  wrapGrid: boolean;
  ruleMasks: RuleMasks;
  visualSettings: EngineVisualSettings;
  viewportOrigin: Vector2;
  viewportZoom: number;
};

export class EngineMaterials {
  readonly copy: ShaderMaterial;
  readonly step: ShaderMaterial;
  readonly display: ShaderMaterial;
  readonly brush: ShaderMaterial;
  readonly invertState: ShaderMaterial;
  readonly lineageCleanup: ShaderMaterial;
  readonly previewOverlay: ShaderMaterial;
  readonly glow: ShaderMaterial;
  readonly trail: ShaderMaterial;
  readonly texture: ShaderMaterial;
  readonly fittedTexture: ShaderMaterial;

  constructor({
    targets,
    emptyMaskTexture,
    wrapGrid,
    ruleMasks,
    visualSettings,
    viewportOrigin,
    viewportZoom,
  }: EngineMaterialsOptions) {
    const gridSize = new Vector2(targets.width, targets.height);

    this.copy = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: copyFragmentShader,
      uniforms: {
        sourceTexture: { value: null as Texture | null },
      },
    });
    this.step = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: conwayFragmentShader,
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        gridSize: { value: gridSize.clone() },
        wrapGrid: { value: wrapGrid },
        birthMask: { value: ruleMasks.birth },
        survivalMask: { value: ruleMasks.survival },
        ageStep: { value: visualSettings.ageGradient.ageStep },
        ageLoop: { value: visualSettings.ageLoop },
        decayStep: { value: visualSettings.decayGradient.ageStep },
        decayLoop: { value: visualSettings.decayLoop },
      },
    });
    this.display = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: displayFragmentShader,
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        previousStateTexture: { value: targets.writeTarget.texture },
        gridSize: { value: gridSize.clone() },
        wrapGrid: { value: wrapGrid },
        visualMode: { value: visualSettings.visualMode },
        lineageColorEnabled: { value: visualSettings.lineageColorEnabled },
        lineageMixAmount: { value: visualSettings.lineageMixAmount },
        backgroundColor: { value: createVector(visualSettings.backgroundColor) },
        lineageColors: { value: createLineageColorUniforms(visualSettings.lineageColors) },
        decayAliveColor: { value: createVector(visualSettings.decayAliveColor) },
        eventColors: { value: createEventColorUniforms(visualSettings.eventGradient) },
        monoColor: { value: createVector(visualSettings.monoColor) },
        neighborAliveColor: { value: createVector(visualSettings.neighborAliveColor) },
        neighborCountTarget: { value: visualSettings.neighborCountTarget },
        ageColors: { value: createAgeColorUniforms(visualSettings.ageGradient) },
        agePositions: { value: createAgePositionUniforms(visualSettings.ageGradient) },
        ageStopCount: { value: visualSettings.ageGradient.colors.length },
        neighborColors: { value: createAgeColorUniforms(visualSettings.neighborGradient) },
        neighborPositions: { value: createAgePositionUniforms(visualSettings.neighborGradient) },
        neighborStopCount: { value: visualSettings.neighborGradient.colors.length },
        decayColors: { value: createAgeColorUniforms(visualSettings.decayGradient) },
        decayPositions: { value: createAgePositionUniforms(visualSettings.decayGradient) },
        decayStopCount: { value: visualSettings.decayGradient.colors.length },
      },
    });
    this.brush = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: brushFragmentShader,
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        brushMaskTexture: { value: emptyMaskTexture },
        gridSize: { value: gridSize.clone() },
        brushCenter: { value: new Vector2(0, 0) },
        brushMaskSize: { value: new Vector2(1, 1) },
        brushSize: { value: 1 },
        agePhase: { value: visualSettings.ageGradient.ageStep },
        lineageId: { value: 0 },
        brushMode: { value: 1 },
        brushShape: { value: 0 },
        brushUseMask: { value: 0 },
      },
    });
    this.invertState = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: invertStateFragmentShader,
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        agePhase: { value: visualSettings.ageGradient.ageStep },
        lineageId: { value: 0 },
      },
    });
    this.lineageCleanup = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: lineageCleanupFragmentShader,
      uniforms: {
        stateTexture: { value: targets.readTarget.texture },
        lineageId: { value: 0 },
      },
    });
    this.previewOverlay = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: previewOverlayFragmentShader,
      uniforms: {
        sourceTexture: { value: targets.trailReadTarget.texture },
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
        backgroundColor: { value: createVector(visualSettings.backgroundColor) },
        glowRadius: { value: visualSettings.experimentalGlowRadius },
      },
    });
    this.trail = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: trailFragmentShader,
      uniforms: {
        currentTexture: { value: targets.displayTarget.texture },
        previousTrailTexture: { value: targets.trailReadTarget.texture },
        stateTexture: { value: targets.readTarget.texture },
        backgroundColor: { value: createVector(visualSettings.backgroundColor) },
        trailAmount: { value: visualSettings.trailAmount },
      },
    });
    this.texture = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: textureFragmentShader,
      uniforms: {
        sourceTexture: { value: targets.trailReadTarget.texture },
        viewportOrigin: { value: viewportOrigin.clone() },
        viewportZoom: { value: viewportZoom },
        fittedScale: { value: new Vector2(1, 1) },
        backgroundColor: { value: createVector(CANVAS_BACKGROUND_COLOR) },
      },
    });
    this.fittedTexture = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: fitTextureFragmentShader,
      uniforms: {
        sourceTexture: { value: targets.trailReadTarget.texture },
        fittedScale: { value: new Vector2(1, 1) },
        backgroundColor: { value: createVector(CANVAS_BACKGROUND_COLOR) },
      },
    });
  }

  setGridSize(width: number, height: number) {
    this.step.uniforms.gridSize.value.set(width, height);
    this.display.uniforms.gridSize.value.set(width, height);
    this.brush.uniforms.gridSize.value.set(width, height);
    this.previewOverlay.uniforms.gridSize.value.set(width, height);
    this.glow.uniforms.gridSize.value.set(width, height);
  }

  dispose() {
    this.copy.dispose();
    this.step.dispose();
    this.display.dispose();
    this.brush.dispose();
    this.invertState.dispose();
    this.lineageCleanup.dispose();
    this.previewOverlay.dispose();
    this.glow.dispose();
    this.trail.dispose();
    this.texture.dispose();
    this.fittedTexture.dispose();
  }
}
