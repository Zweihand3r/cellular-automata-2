import {
  Box3,
  DepthTexture,
  GLSL3,
  Matrix4,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  RawShaderMaterial,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type BufferGeometry,
  type WebGLRenderer,
} from 'three';
import { sceneShadowDepthFragmentShader } from '../shaders/sceneShadow';

/**
 * Fixed-sun depth map for scene shadows, shared by the 2.5D surfaces and Volume voxels. It
 * draws the displayed geometry with the display vertex shader and uniforms, so casters
 * always match what is visible. Callers invalidate it when visible geometry changes.
 */
export class SceneShadowPass {
  readonly matrix = new Matrix4();
  private readonly depthTexture = new DepthTexture(1, 1);
  private readonly target = new WebGLRenderTarget(1, 1, {
    depthTexture: this.depthTexture,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    generateMipmaps: false,
    stencilBuffer: false,
  });
  private readonly camera = new OrthographicCamera();
  private readonly scene = new Scene();
  private readonly material: RawShaderMaterial;
  private readonly displayMaterial: RawShaderMaterial;
  private readonly surface: Mesh;
  private readonly lightDirection: Vector3;
  private readonly gridSize = new Vector2();
  private readonly corner = new Vector3();
  private readonly bounds = new Box3();
  private readonly center = new Vector3();
  private maximumHeight = -1;
  private dirty = true;
  private sphereRadius = -1;
  private receiverPlaneY: number | undefined;
  private unitScale = 1;

  constructor(
    geometry: BufferGeometry,
    displayMaterial: RawShaderMaterial,
    lightDirection: Vector3,
    fragmentShader = sceneShadowDepthFragmentShader,
  ) {
    this.displayMaterial = displayMaterial;
    this.lightDirection = lightDirection;
    // Reuse the display deformation so lifecycle, regional rules and footprints agree.
    this.material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: displayMaterial.vertexShader,
      fragmentShader,
      uniforms: displayMaterial.uniforms,
      colorWrite: false,
    });
    this.surface = new Mesh(geometry, this.material);
    this.surface.frustumCulled = false;
    this.scene.add(this.surface);
  }

  get texture() {
    return this.depthTexture;
  }

  get mapSize() {
    return this.target.width;
  }

  get depthBias() {
    const worldBias = Math.min(0.02 * this.unitScale, Math.max(0.002 * this.unitScale, this.worldUnitsPerTexel * 0.01));
    // The unsigned-int DepthTexture attachment uses normalized 24-bit depth.
    return worldBias / (this.camera.far - this.camera.near) + 2 / 0xffffff;
  }

  get normalBias() {
    return Math.min(0.04 * this.unitScale, Math.max(0.005 * this.unitScale, this.worldUnitsPerTexel * 0.05));
  }

  private get worldUnitsPerTexel() {
    return Math.max(
      this.camera.right - this.camera.left,
      this.camera.top - this.camera.bottom,
    ) / this.mapSize;
  }

  invalidate() {
    this.dirty = true;
  }

  render(renderer: WebGLRenderer, width: number, height: number, maximumHeight: number, requestedMapSize: number) {
    this.unitScale = 1;
    const mapSize = Math.min(requestedMapSize, renderer.capabilities.maxTextureSize);
    const mapChanged = this.mapSize !== mapSize;
    if (mapChanged) this.target.setSize(mapSize, mapSize);
    if (mapChanged || this.gridSize.x !== width || this.gridSize.y !== height || this.maximumHeight !== maximumHeight) {
      this.gridSize.set(width, height);
      this.maximumHeight = maximumHeight;
      this.fitCamera(width, height, maximumHeight);
      this.dirty = true;
    }
    this.renderDepth(renderer);
  }

  /**
   * Fits the light's view to a sphere around the origin: planets and Volume worlds. A
   * horizontal receiver plane below it, such as Volume's ground, extends only the depth
   * range: shadows on it share the casters' light-space XY.
   */
  renderSphere(
    renderer: WebGLRenderer,
    radius: number,
    transform: Matrix4,
    requestedMapSize: number,
    cellWidth: number,
    receiverPlaneY?: number,
  ) {
    const scaleChanged = this.unitScale !== cellWidth;
    this.unitScale = cellWidth;
    const mapSize = Math.min(requestedMapSize, renderer.capabilities.maxTextureSize);
    const mapChanged = this.mapSize !== mapSize;
    if (mapChanged) this.target.setSize(mapSize, mapSize);
    if (!this.surface.matrix.equals(transform)) {
      this.surface.matrixAutoUpdate = false;
      this.surface.matrix.copy(transform);
      this.surface.matrixWorldNeedsUpdate = true;
      this.dirty = true;
    }
    if (mapChanged || radius !== this.sphereRadius || scaleChanged || receiverPlaneY !== this.receiverPlaneY) {
      this.sphereRadius = radius;
      this.receiverPlaneY = receiverPlaneY;
      const padding = 0.05 * cellWidth + radius * 4 / mapSize;
      this.camera.position.copy(this.lightDirection).multiplyScalar(radius * 3);
      this.camera.lookAt(0, 0, 0);
      this.camera.updateMatrixWorld();
      this.camera.left = this.camera.bottom = -radius - padding;
      this.camera.right = this.camera.top = radius + padding;
      this.camera.near = Math.max(0.001, radius * 2 - padding);
      this.camera.far = radius * 4 + padding + this.receiverPlaneDepth(radius, receiverPlaneY);
      this.camera.updateProjectionMatrix();
      this.updateShadowMatrix();
      this.dirty = true;
    }
    this.renderDepth(renderer);
  }

  /**
   * Depth beyond the sphere's far side needed to reach a plane at `planeY`, within the
   * casters' footprint: a disc of the sphere's radius around the light axis.
   */
  private receiverPlaneDepth(radius: number, planeY: number | undefined) {
    if (planeY === undefined) return 0;
    const lightHeight = Math.max(this.lightDirection.y, 0.01);
    const footprintRise = radius * Math.sqrt(Math.max(0, 1 - lightHeight * lightHeight));
    return Math.max(0, (footprintRise - planeY) / lightHeight - radius);
  }

  private renderDepth(renderer: WebGLRenderer) {
    if (this.material.vertexShader !== this.displayMaterial.vertexShader) {
      this.material.vertexShader = this.displayMaterial.vertexShader;
      this.material.needsUpdate = true;
      this.dirty = true;
    }
    if (!this.dirty) return;

    const previousTarget = renderer.getRenderTarget();
    const previousAutoClear = renderer.autoClear;
    try {
      renderer.autoClear = false;
      renderer.setRenderTarget(this.target);
      renderer.clear(false, true, false);
      renderer.render(this.scene, this.camera);
      this.dirty = false;
    } finally {
      renderer.setRenderTarget(previousTarget);
      renderer.autoClear = previousAutoClear;
    }
  }

  private fitCamera(width: number, height: number, maximumHeight: number) {
    const halfWidth = width * 0.5;
    const halfDepth = height * 0.5;
    const groundY = 0;
    const radius = Math.hypot(halfWidth, halfDepth, maximumHeight);
    this.center.set(0, maximumHeight * 0.5, 0);
    this.camera.position.copy(this.lightDirection).multiplyScalar(radius * 3).add(this.center);
    this.camera.lookAt(this.center);
    this.camera.updateMatrixWorld();

    this.bounds.makeEmpty();
    for (const x of [-halfWidth, halfWidth]) {
      for (const y of [groundY, maximumHeight]) {
        for (const z of [-halfDepth, halfDepth]) {
          this.corner.set(x, y, z).applyMatrix4(this.camera.matrixWorldInverse);
          this.bounds.expandByPoint(this.corner);
          // Ground projections share the caster's light-space XY; only depth extends.
          const groundDistance = (y - groundY) / this.lightDirection.y;
          this.corner.set(
            x - this.lightDirection.x * groundDistance,
            groundY,
            z - this.lightDirection.z * groundDistance,
          ).applyMatrix4(this.camera.matrixWorldInverse);
          this.bounds.expandByPoint(this.corner);
        }
      }
    }
    const { min, max } = this.bounds;
    // Reserve space for normal offsets and filtering without diluting map detail.
    const padding = 0.05 + 2 * Math.max(max.x - min.x, max.y - min.y) / this.mapSize;
    this.camera.left = min.x - padding;
    this.camera.right = max.x + padding;
    this.camera.bottom = min.y - padding;
    this.camera.top = max.y + padding;
    this.camera.near = Math.max(0.1, -max.z - 1);
    this.camera.far = Math.max(this.camera.near + 1, -min.z + 1);
    this.camera.updateProjectionMatrix();
    this.updateShadowMatrix();
  }

  private updateShadowMatrix() {
    this.matrix.set(
      0.5, 0, 0, 0.5,
      0, 0.5, 0, 0.5,
      0, 0, 0.5, 0.5,
      0, 0, 0, 1,
    ).multiply(this.camera.projectionMatrix).multiply(this.camera.matrixWorldInverse);
  }

  dispose() {
    this.material.dispose();
    this.target.dispose();
  }
}
