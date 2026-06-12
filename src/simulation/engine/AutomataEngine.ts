import {
  DataTexture,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Texture,
  UnsignedByteType,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { DEFAULT_SEED_DENSITY, MINIMUM_GRID_CELLS } from '../../constants/defaults';
import type { RuleMasks } from '../rules/lifeLikeRule';
import { conwayFragmentShader } from '../shaders/conwayFragment';
import { copyFragmentShader } from '../shaders/copyFragment';
import { displayFragmentShader } from '../shaders/displayFragment';
import { fullscreenVertexShader } from '../shaders/fullscreenVertex';

export type AutomataEngineOptions = {
  canvas: HTMLCanvasElement;
  cellSize: number;
  wrapGrid: boolean;
  ruleMasks: RuleMasks;
  onGridMetricsChange?: (metrics: GridMetrics) => void;
};

export type GridMetrics = {
  columns: number;
  rows: number;
  cellSize: number;
};

export class AutomataEngine {
  private readonly renderer: WebGLRenderer;
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly scene = new Scene();
  private readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly copyMaterial: ShaderMaterial;
  private readonly stepMaterial: ShaderMaterial;
  private readonly displayMaterial: ShaderMaterial;
  private readonly onGridMetricsChange?: (metrics: GridMetrics) => void;
  private wrapGrid: boolean;
  private ruleMasks: RuleMasks;
  private targets: [WebGLRenderTarget, WebGLRenderTarget];
  private readTargetIndex = 0;
  private readonly cellSize: number;
  private gridWidth = MINIMUM_GRID_CELLS;
  private gridHeight = MINIMUM_GRID_CELLS;

  constructor({
    canvas,
    cellSize,
    wrapGrid,
    ruleMasks,
    onGridMetricsChange,
  }: AutomataEngineOptions) {
    this.cellSize = cellSize;
    this.wrapGrid = wrapGrid;
    this.ruleMasks = ruleMasks;
    this.onGridMetricsChange = onGridMetricsChange;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x06070a, 1);

    this.targets = [
      this.createTarget(this.gridWidth, this.gridHeight),
      this.createTarget(this.gridWidth, this.gridHeight),
    ];
    this.copyMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: copyFragmentShader,
      uniforms: {
        sourceTexture: { value: null as Texture | null },
      },
    });
    this.stepMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: conwayFragmentShader,
      uniforms: {
        stateTexture: { value: this.readTarget.texture },
        gridSize: { value: new Vector2(this.gridWidth, this.gridHeight) },
        wrapGrid: { value: this.wrapGrid },
        birthMask: { value: this.ruleMasks.birth },
        survivalMask: { value: this.ruleMasks.survival },
      },
    });
    this.displayMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: displayFragmentShader,
      uniforms: {
        stateTexture: { value: this.readTarget.texture },
      },
    });

    this.mesh = new Mesh(new PlaneGeometry(2, 2), this.displayMaterial);
    this.scene.add(this.mesh);
    this.randomize();
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) {
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);

    const nextWidth = Math.max(MINIMUM_GRID_CELLS, Math.ceil(width / this.cellSize));
    const nextHeight = Math.max(MINIMUM_GRID_CELLS, Math.ceil(height / this.cellSize));

    if (nextWidth !== this.gridWidth || nextHeight !== this.gridHeight) {
      this.resizeGrid(nextWidth, nextHeight);
      return;
    }

    this.render();
  }

  setWrapGrid(wrapGrid: boolean) {
    this.wrapGrid = wrapGrid;
    this.stepMaterial.uniforms.wrapGrid.value = wrapGrid;
  }

  setRuleMasks(ruleMasks: RuleMasks) {
    this.ruleMasks = ruleMasks;
    this.stepMaterial.uniforms.birthMask.value = ruleMasks.birth;
    this.stepMaterial.uniforms.survivalMask.value = ruleMasks.survival;
  }

  randomize() {
    const seed = new Uint8Array(this.gridWidth * this.gridHeight * 4);

    for (let index = 0; index < seed.length; index += 4) {
      seed[index] = Math.random() < DEFAULT_SEED_DENSITY ? 255 : 0;
      seed[index + 3] = 255;
    }

    const seedTexture = new DataTexture(
      seed,
      this.gridWidth,
      this.gridHeight,
      RGBAFormat,
      UnsignedByteType,
    );
    seedTexture.magFilter = NearestFilter;
    seedTexture.minFilter = NearestFilter;
    seedTexture.needsUpdate = true;

    this.copyMaterial.uniforms.sourceTexture.value = seedTexture;
    this.mesh.material = this.copyMaterial;
    this.renderer.setRenderTarget(this.readTarget);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    seedTexture.dispose();
    this.render();
  }

  clear() {
    this.renderer.setRenderTarget(this.readTarget);
    this.renderer.clear();
    this.renderer.setRenderTarget(null);
    this.render();
  }

  step() {
    this.stepMaterial.uniforms.stateTexture.value = this.readTarget.texture;
    this.mesh.material = this.stepMaterial;
    this.renderer.setRenderTarget(this.writeTarget);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.readTargetIndex = 1 - this.readTargetIndex;
    this.render();
  }

  render() {
    this.displayMaterial.uniforms.stateTexture.value = this.readTarget.texture;
    this.mesh.material = this.displayMaterial;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.targets.forEach((target) => target.dispose());
    this.copyMaterial.dispose();
    this.stepMaterial.dispose();
    this.displayMaterial.dispose();
    this.mesh.geometry.dispose();
    this.renderer.dispose();
  }

  private resizeGrid(width: number, height: number) {
    this.targets.forEach((target) => target.dispose());
    this.gridWidth = width;
    this.gridHeight = height;
    this.readTargetIndex = 0;
    this.targets = [this.createTarget(width, height), this.createTarget(width, height)];
    this.stepMaterial.uniforms.gridSize.value.set(width, height);
    this.emitGridMetrics();
    this.randomize();
  }

  private emitGridMetrics() {
    this.onGridMetricsChange?.({
      columns: this.gridWidth,
      rows: this.gridHeight,
      cellSize: this.cellSize,
    });
  }

  private createTarget(width: number, height: number) {
    return new WebGLRenderTarget(width, height, {
      format: RGBAFormat,
      type: UnsignedByteType,
      magFilter: NearestFilter,
      minFilter: NearestFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
  }

  private get readTarget() {
    return this.targets[this.readTargetIndex];
  }

  private get writeTarget() {
    return this.targets[1 - this.readTargetIndex];
  }
}
