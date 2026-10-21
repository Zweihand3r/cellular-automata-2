import {
  AdditiveBlending,
  Color,
  LinearFilter,
  MathUtils,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
  type WebGLRenderer,
  WebGLRenderTarget,
  Vector2,
  Vector3,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DisplayMode } from '../../../constants/displayModes';
import {
  MAX_PLANET_DISTANCE,
  MIN_PLANET_DISTANCE,
} from '../../../constants/defaults';
import type { RuleSplitSelector } from '../../rules/ruleSplit';
import {
  getRegionOutlineFunctionsShader,
  getRegionOutlineUniformsShader,
} from '../../shaders/regionOutline';
import {
  getRuleSplitSelectorShaderKind,
  type RuleSplitSelectorShaderKind,
} from '../../shaders/ruleSplitSelector';
import type {
  EngineRegionOverlaySettings,
  PlanetViewSettings,
} from '../engineTypes';
import {
  applyRuleSplitSelectorUniforms,
  createRuleSplitSelectorMaterialUniforms,
} from './ruleSplitUniforms';

const VISIBLE_TEXTURE_SIZE = 128;
const MOOD_GRID_SIZE = 12;
const MOOD_TILE_SAMPLE_COUNT = 6;
const MOOD_CAMERA_DISTANCE = 4.8;
const planetTextureVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const planetTextureFragmentShader = /* glsl */ `
uniform sampler2D planetTexture;
varying vec2 vUv;

void main() {
  gl_FragColor = texture2D(planetTexture, vUv);
}
`;

const planetRegionFragmentShaderCache = new Map<
  RuleSplitSelectorShaderKind,
  string
>();

const atmosphereVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const atmosphereFragmentShader = /* glsl */ `
uniform sampler2D moodTexture;
uniform int atmosphereMode;
varying vec2 vUv;

void main() {
  if (atmosphereMode == 0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float radius = distance(vUv, vec2(0.5));
  vec2 moodUv = mix(vec2(0.5), vUv, 0.68);
  vec3 atmosphereColor = texture2D(moodTexture, moodUv).rgb;
  float outerFade = 1.0 - smoothstep(0.31, 0.59, radius);
  float glow = 0.0;

  if (atmosphereMode == 1) {
    float bodyFade = smoothstep(0.2, 0.34, radius);
    glow = bodyFade * outerFade;
  } else if (atmosphereMode == 2) {
    float surfaceHaze = 0.16 * (1.0 - smoothstep(0.0, 0.46, radius));
    float limbThickness = smoothstep(0.08, 0.42, radius);
    glow = (surfaceHaze + limbThickness * 0.84) * outerFade;
  } else {
    float bulb = 1.0 - smoothstep(0.31, 0.59, radius);
    glow = bulb;
  }

  gl_FragColor = vec4(atmosphereColor * glow, glow * 0.78);
}
`;

const averageVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const moodAverageFragmentShader = /* glsl */ `
uniform sampler2D visibleTexture;
varying vec2 vUv;

void main() {
  vec2 tileOrigin = floor(vUv * float(${MOOD_GRID_SIZE})) / float(${MOOD_GRID_SIZE});
  vec2 tileSize = vec2(1.0 / float(${MOOD_GRID_SIZE}));
  vec3 color = vec3(0.0);

  for (int y = 0; y < ${MOOD_TILE_SAMPLE_COUNT}; y += 1) {
    for (int x = 0; x < ${MOOD_TILE_SAMPLE_COUNT}; x += 1) {
      vec2 sampleOffset =
        (vec2(float(x), float(y)) + 0.5) / float(${MOOD_TILE_SAMPLE_COUNT});
      color += texture2D(visibleTexture, tileOrigin + sampleOffset * tileSize).rgb;
    }
  }

  color /= float(${MOOD_TILE_SAMPLE_COUNT * MOOD_TILE_SAMPLE_COUNT});
  gl_FragColor = vec4(color, 1.0);
}
`;

export class PlanetPresenter {
  private readonly scene = new Scene();
  private readonly moodScene = new Scene();
  private readonly averageScene = new Scene();
  private readonly averageCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly moodCamera = new PerspectiveCamera(38, 1, 0.1, 10);
  private readonly camera = new PerspectiveCamera(38, 1, 0.1, 10);
  private readonly controls: OrbitControls;
  private readonly material = createPlanetTextureMaterial();
  private regionMaterial: ShaderMaterial | null = null;
  private readonly moodMaterial = createPlanetTextureMaterial();
  private readonly visibleTarget = createLinearRenderTarget(
    VISIBLE_TEXTURE_SIZE,
    VISIBLE_TEXTURE_SIZE,
  );
  private readonly moodTarget = createLinearRenderTarget(MOOD_GRID_SIZE, MOOD_GRID_SIZE);
  private readonly moodAverageMaterial = new ShaderMaterial({
    vertexShader: averageVertexShader,
    fragmentShader: moodAverageFragmentShader,
    uniforms: {
      visibleTexture: { value: this.visibleTarget.texture },
    },
  });
  private readonly moodAverageQuad: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly atmosphereMaterial = new ShaderMaterial({
    vertexShader: atmosphereVertexShader,
    fragmentShader: atmosphereFragmentShader,
    uniforms: {
      atmosphereMode: { value: 1 },
      moodTexture: { value: this.moodTarget.texture },
    },
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  private readonly mesh: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly moodMesh: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly atmosphereMesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private planetViewSettings: PlanetViewSettings;
  private displayMode: DisplayMode;
  private lastRenderTime = performance.now();
  private rotationY = -0.35;

  constructor(
    canvas: HTMLCanvasElement,
    planetViewSettings: PlanetViewSettings,
    displayMode: DisplayMode,
  ) {
    this.planetViewSettings = planetViewSettings;
    this.displayMode = displayMode;
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.minDistance = MIN_PLANET_DISTANCE;
    this.controls.maxDistance = MAX_PLANET_DISTANCE;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.75;
    this.syncControlsEnabled();

    this.camera.position.set(0, 0, planetViewSettings.distance);
    this.syncAtmosphereMode();
    this.mesh = new Mesh(new SphereGeometry(1, 96, 48), this.material);
    this.moodMesh = new Mesh(new SphereGeometry(1, 96, 48), this.moodMaterial);
    this.mesh.renderOrder = 1;
    this.atmosphereMesh = new Mesh(new PlaneGeometry(3.1, 3.1), this.atmosphereMaterial);
    this.atmosphereMesh.renderOrder = 0;
    this.moodAverageQuad = new Mesh(new PlaneGeometry(2, 2), this.moodAverageMaterial);
    this.applyRotation();
    this.scene.add(this.atmosphereMesh);
    this.scene.add(this.mesh);
    this.moodScene.add(this.moodMesh);
    this.averageScene.add(this.moodAverageQuad);
  }

  setSize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  render(
    renderer: WebGLRenderer,
    texture: Texture,
    regionOverlaySettings: EngineRegionOverlaySettings,
    ruleSplitSelector: RuleSplitSelector,
    gridWidth: number,
    gridHeight: number,
    advanceAnimation = true,
  ) {
    const surfaceMaterial = regionOverlaySettings.visible
      ? this.getRegionMaterial(ruleSplitSelector)
      : this.material;

    surfaceMaterial.uniforms.planetTexture.value = texture;
    this.mesh.material = surfaceMaterial;

    if (regionOverlaySettings.visible) {
      surfaceMaterial.uniforms.gridSize.value.set(gridWidth, gridHeight);
      surfaceMaterial.uniforms.regionAColor.value.set(
        ...regionOverlaySettings.regionAColor,
      );
      surfaceMaterial.uniforms.regionBColor.value.set(
        ...regionOverlaySettings.regionBColor,
      );
    }

    this.moodMaterial.uniforms.planetTexture.value = texture;
    if (advanceAnimation) {
      const now = performance.now();
      const deltaSeconds = Math.min(0.25, (now - this.lastRenderTime) / 1000);
      this.lastRenderTime = now;
      this.rotationY += (this.planetViewSettings.spinRpm * Math.PI * 2 * deltaSeconds) / 60;
      this.applyRotation();
      this.controls.update();
    }
    this.atmosphereMesh.quaternion.copy(this.camera.quaternion);
    this.renderMoodTexture(renderer);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(this.scene, this.camera);
  }

  setDisplayMode(displayMode: DisplayMode) {
    this.displayMode = displayMode;
    this.syncControlsEnabled();
  }

  setPlanetViewSettings(planetViewSettings: PlanetViewSettings) {
    const distanceChanged = planetViewSettings.distance !== this.planetViewSettings.distance;

    this.planetViewSettings = planetViewSettings;
    this.syncAtmosphereMode();

    if (distanceChanged) {
      this.camera.position.z = planetViewSettings.distance;
    }

    this.applyRotation();
    this.syncControlsEnabled();
  }

  dispose() {
    this.controls.dispose();
    this.mesh.geometry.dispose();
    this.moodMesh.geometry.dispose();
    this.atmosphereMesh.geometry.dispose();
    this.moodAverageQuad.geometry.dispose();
    this.material.dispose();
    this.regionMaterial?.dispose();
    this.moodMaterial.dispose();
    this.moodAverageMaterial.dispose();
    this.atmosphereMaterial.dispose();
    this.visibleTarget.dispose();
    this.moodTarget.dispose();
  }

  private applyRotation() {
    this.mesh.rotation.x = MathUtils.degToRad(this.planetViewSettings.tilt);
    this.mesh.rotation.y = this.rotationY;
    this.moodMesh.rotation.copy(this.mesh.rotation);
  }

  private getRegionMaterial(selector: RuleSplitSelector) {
    const selectorKind = getRuleSplitSelectorShaderKind(selector);

    if (!this.regionMaterial) {
      this.regionMaterial = createPlanetRegionMaterial(selector);
    }

    const fragmentShader = getPlanetRegionFragmentShader(selectorKind);

    if (this.regionMaterial.fragmentShader !== fragmentShader) {
      this.regionMaterial.fragmentShader = fragmentShader;
      this.regionMaterial.needsUpdate = true;
    }

    applyRuleSplitSelectorUniforms(this.regionMaterial, selector);

    return this.regionMaterial;
  }

  private syncAtmosphereMode() {
    this.atmosphereMaterial.uniforms.atmosphereMode.value = getAtmosphereModeUniform(
      this.planetViewSettings.atmosphereMode,
    );
  }

  private renderMoodTexture(renderer: WebGLRenderer) {
    const previousRenderTarget = renderer.getRenderTarget();
    const previousClearColor = renderer.getClearColor(new Color());
    const previousClearAlpha = renderer.getClearAlpha();

    this.moodCamera.copy(this.camera);
    this.moodCamera.position.copy(this.camera.position).setLength(MOOD_CAMERA_DISTANCE);
    this.moodCamera.lookAt(0, 0, 0);
    this.moodCamera.aspect = 1;
    this.moodCamera.updateProjectionMatrix();
    renderer.setRenderTarget(this.visibleTarget);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(this.moodScene, this.moodCamera);
    this.moodAverageMaterial.uniforms.visibleTexture.value = this.visibleTarget.texture;
    renderer.setRenderTarget(this.moodTarget);
    renderer.render(this.averageScene, this.averageCamera);
    renderer.setRenderTarget(previousRenderTarget);
    renderer.setClearColor(previousClearColor, previousClearAlpha);
  }

  private syncControlsEnabled() {
    this.controls.enabled =
      this.displayMode === 'planet' && this.planetViewSettings.projection === 'sphere';
  }
}

function getAtmosphereModeUniform(mode: PlanetViewSettings['atmosphereMode']) {
  if (mode === 'none') {
    return 0;
  }

  if (mode === 'haze') {
    return 2;
  }

  return mode === 'bulb' ? 3 : 1;
}

function createPlanetTextureMaterial() {
  return new ShaderMaterial({
    vertexShader: planetTextureVertexShader,
    fragmentShader: planetTextureFragmentShader,
    uniforms: {
      planetTexture: { value: null as Texture | null },
    },
  });
}

function createPlanetRegionMaterial(selector: RuleSplitSelector) {
  return new ShaderMaterial({
    vertexShader: planetTextureVertexShader,
    fragmentShader: getPlanetRegionFragmentShader(
      getRuleSplitSelectorShaderKind(selector),
    ),
    uniforms: {
      planetTexture: { value: null as Texture | null },
      gridSize: { value: new Vector2(1, 1) },
      regionAColor: { value: new Vector3(1, 1, 1) },
      regionBColor: { value: new Vector3(1, 1, 1) },
      ...createRuleSplitSelectorMaterialUniforms(selector),
    },
  });
}

function getPlanetRegionFragmentShader(
  selectorKind: RuleSplitSelectorShaderKind,
) {
  const cachedShader = planetRegionFragmentShaderCache.get(selectorKind);

  if (cachedShader) {
    return cachedShader;
  }

  const shader = /* glsl */ `
uniform sampler2D planetTexture;
${getRegionOutlineUniformsShader(selectorKind)}

varying vec2 vUv;

${getRegionOutlineFunctionsShader(selectorKind)}

void main() {
  vec4 source = texture2D(planetTexture, vUv);
  vec4 outline = regionOutlineForUv(vUv);

  gl_FragColor = vec4(
    mix(source.rgb, outline.rgb, outline.a),
    source.a
  );
}
`;

  planetRegionFragmentShaderCache.set(selectorKind, shader);

  return shader;
}

function createLinearRenderTarget(width: number, height: number) {
  return new WebGLRenderTarget(width, height, {
    depthBuffer: false,
    magFilter: LinearFilter,
    minFilter: LinearFilter,
    stencilBuffer: false,
  });
}
