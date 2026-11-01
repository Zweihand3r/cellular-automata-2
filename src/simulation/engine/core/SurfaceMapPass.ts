import {
  GLSL3,
  Mesh,
  NearestFilter,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type RawShaderMaterial,
  type WebGLRenderer,
} from 'three';
import { fullscreenVertexShader } from '../../shaders/fullscreenVertex';
import {
  createSurfaceHeightFragmentShader,
  createSurfaceBlurFragmentShader,
} from '../../shaders/surfaceHeight';
import type { RuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';

export class SurfaceMapPass {
  private heightTarget = createSurfaceTarget(false);
  private blurTarget = createSurfaceTarget(false);
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly scene = new Scene();
  private readonly resolveMaterial: ShaderMaterial;
  private readonly blurMaterial = new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: fullscreenVertexShader,
    fragmentShader: createSurfaceBlurFragmentShader(),
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
    uniforms: {
      heightTexture: { value: this.heightTarget.texture },
      blendColorTexture: { value: null },
      gridSize: { value: new Vector2() },
      blurDirection: { value: new Vector2(1, 0) },
      smoothness: { value: 0 },
      colorSmoothness: { value: 0 },
    },
  });
  private readonly quad: Mesh<PlaneGeometry, ShaderMaterial>;
  private shaderKey = '';
  private blendColors = false;
  private smoothness = -1;
  private colorSmoothness = -1;
  private dirty = true;
  private readonly planet: boolean;

  constructor(displayMaterial: RawShaderMaterial, planet = false) {
    this.planet = planet;
    this.resolveMaterial = new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: fullscreenVertexShader,
      fragmentShader: createSurfaceHeightFragmentShader('none'),
      uniforms: displayMaterial.uniforms,
      depthTest: false,
      depthWrite: false,
      blending: NoBlending,
    });
    this.blurMaterial.uniforms.backgroundColor = displayMaterial.uniforms.backgroundColor;
    this.quad = new Mesh(new PlaneGeometry(2, 2), this.resolveMaterial);
    this.scene.add(this.quad);
  }

  get texture() {
    return this.heightTarget.texture;
  }

  get colorTexture() {
    return this.blendColors ? this.heightTarget.textures[1] : null;
  }

  invalidate() {
    this.dirty = true;
  }

  render(
    renderer: WebGLRenderer,
    width: number,
    height: number,
    selectorKind: 'none' | RuleSplitSelectorShaderKind,
    smoothness: number,
    colorSmoothness: number,
    blendColors = false,
  ) {
    const activeColorSmoothness = blendColors ? colorSmoothness : 0;
    if (blendColors !== this.blendColors) {
      this.heightTarget.dispose();
      this.blurTarget.dispose();
      this.heightTarget = createSurfaceTarget(blendColors);
      this.blurTarget = createSurfaceTarget(blendColors);
      this.blendColors = blendColors;
      this.dirty = true;
    }
    if (width !== this.heightTarget.width || height !== this.heightTarget.height) {
      this.heightTarget.setSize(width, height);
      this.blurTarget.setSize(width, height);
      this.dirty = true;
    }
    this.blurMaterial.uniforms.gridSize.value.set(width, height);
    const shaderKey = `${selectorKind}|${blendColors}`;
    if (shaderKey !== this.shaderKey) {
      this.resolveMaterial.fragmentShader = createSurfaceHeightFragmentShader(selectorKind, blendColors);
      this.resolveMaterial.needsUpdate = true;
      this.blurMaterial.fragmentShader = createSurfaceBlurFragmentShader(blendColors, this.planet);
      this.blurMaterial.needsUpdate = true;
      this.shaderKey = shaderKey;
      this.dirty = true;
    }
    if (smoothness !== this.smoothness) {
      this.smoothness = smoothness;
      this.blurMaterial.uniforms.smoothness.value = smoothness;
      this.dirty = true;
    }
    if (activeColorSmoothness !== this.colorSmoothness) {
      this.colorSmoothness = activeColorSmoothness;
      this.blurMaterial.uniforms.colorSmoothness.value = activeColorSmoothness;
      this.dirty = true;
    }
    if (!this.dirty) return;

    const previousTarget = renderer.getRenderTarget();
    const previousAutoClear = renderer.autoClear;
    try {
      renderer.autoClear = false;
      this.quad.material = this.resolveMaterial;
      renderer.setRenderTarget(this.heightTarget);
      renderer.render(this.scene, this.camera);
      if (smoothness > 0 || activeColorSmoothness > 0) {
        this.quad.material = this.blurMaterial;
        this.blurMaterial.uniforms.heightTexture.value = this.heightTarget.texture;
        this.blurMaterial.uniforms.blendColorTexture.value = this.colorTexture;
        this.blurMaterial.uniforms.blurDirection.value.set(1, 0);
        renderer.setRenderTarget(this.blurTarget);
        renderer.render(this.scene, this.camera);
        this.blurMaterial.uniforms.heightTexture.value = this.blurTarget.texture;
        this.blurMaterial.uniforms.blendColorTexture.value = blendColors ? this.blurTarget.textures[1] : null;
        this.blurMaterial.uniforms.blurDirection.value.set(0, 1);
        renderer.setRenderTarget(this.heightTarget);
        renderer.render(this.scene, this.camera);
      }
      this.dirty = false;
    } finally {
      renderer.setRenderTarget(previousTarget);
      renderer.autoClear = previousAutoClear;
    }
  }

  dispose() {
    this.heightTarget.dispose();
    this.blurTarget.dispose();
    this.resolveMaterial.dispose();
    this.blurMaterial.dispose();
    this.quad.geometry.dispose();
  }
}

function createSurfaceTarget(blendColors: boolean) {
  return new WebGLRenderTarget(1, 1, {
    count: blendColors ? 2 : 1,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  });
}
