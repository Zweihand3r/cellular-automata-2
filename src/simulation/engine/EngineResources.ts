import {
  Color,
  type ColorRepresentation,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';

export class EngineResources {
  readonly renderer: WebGLRenderer;
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly scene = new Scene();
  private readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor(canvas: HTMLCanvasElement, initialMaterial: ShaderMaterial) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x06070a, 1);

    this.mesh = new Mesh(new PlaneGeometry(2, 2), initialMaterial);
    this.scene.add(this.mesh);
  }

  setSize(width: number, height: number) {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
  }

  renderMaterial(material: ShaderMaterial, target: WebGLRenderTarget | null = null) {
    this.mesh.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.scene, this.camera);
  }

  clearTarget(target: WebGLRenderTarget, color: ColorRepresentation) {
    const previousClearColor = this.renderer.getClearColor(new Color());
    const previousClearAlpha = this.renderer.getClearAlpha();

    this.renderer.setClearColor(color, 1);
    this.renderer.setRenderTarget(target);
    this.renderer.clear();
    this.renderer.setRenderTarget(null);
    this.renderer.setClearColor(previousClearColor, previousClearAlpha);
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.renderer.dispose();
  }
}
