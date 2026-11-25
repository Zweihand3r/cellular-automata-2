import type {
  CompiledAgeGradient,
  CompiledGradient,
} from '../../constants/visualPresets';
import type { CellShape } from '../../constants/cellShapes';
import type { CellSizingSettings } from '../../constants/cellSizing';
import type { DisplayMode } from '../../constants/displayModes';
import type { CameraNavigationSettings, CameraProjection } from '../../constants/camera';
import type { SceneCameraPoses } from '../camera/sceneCameraPose';
import type {
  SurfaceHeightSettings,
  SurfaceType,
  SurfaceColorMode,
} from '../../constants/surface';
import type {
  SceneForm,
  SceneGroundMode,
  SceneShadowQuality,
} from '../../constants/scene';
import type { VisualOutputMode } from '../../constants/visualOutputModes';
import type { TrailOnset, VisualLayers } from '../../constants/visualLayers';
import type {
  BrushMaskData,
  BrushShape,
  BrushStampPayload,
} from '../brush/brushTypes';
import type { NeighborhoodRuleMasks } from '../rules/ruleNeighborhood';
import type { RuleSplitSelector } from '../rules/ruleSplit';
import type {
  SeedPreviewInspectionMode,
  SeedSource,
} from '../seeding/seedTypes';
import type { GridRect } from '../selection/gridSelection';

export type AutomataEngineOptions = {
  canvas: HTMLCanvasElement;
  cellSize: number;
  gridResolution: GridResolutionSettings;
  viewportZoom: number;
  displayMode: DisplayMode;
  sceneForm: SceneForm;
  sceneBlackBackground: boolean;
  cameraNavigation: CameraNavigationSettings;
  cameraPoses?: SceneCameraPoses;
  planetViewSettings: PlanetViewSettings;
  wrapGrid: boolean;
  ruleMasks: NeighborhoodRuleMasks;
  ruleSplitSettings: EngineRuleSplitSettings;
  regionOverlaySettings: EngineRegionOverlaySettings;
  visualSettings: EngineVisualSettings;
  seedSource: SeedSource;
  selectedLineageId: number;
  onGridMetricsChange?: (metrics: GridMetrics) => void;
  onViewportZoomChange?: (viewportZoom: number) => void;
};

export type EngineRuleSplitSettings = {
  enabled: boolean;
  selector: RuleSplitSelector;
  secondaryRuleMasks: NeighborhoodRuleMasks;
};

export type EngineRegionOverlaySettings = {
  visible: boolean;
  regionAColor: [number, number, number];
  regionBColor: [number, number, number];
};

export type EngineVisualSettings = {
  surfaceHeights: SurfaceHeightSettings;
  surfaceType: SurfaceType;
  planetPlain: boolean;
  surfaceSmoothness: number;
  surfaceColorMode: SurfaceColorMode;
  surfaceColorSmoothness: number;
  sceneGroundMode: SceneGroundMode;
  scenePlatformThickness: number;
  scenePlatformPadding: number;
  sceneShadowQuality: SceneShadowQuality;
  sceneNightAmount: number;
  sceneClayEnabled: boolean;
  sceneCameraProjection: CameraProjection;
  cellShape: CellShape;
  cellSizing: CellSizingSettings;
  cellSizingEnabled: boolean;
  visualLayers: VisualLayers;
  // Region A's layers when Region B matches them.
  regionBVisualLayers: VisualLayers;
  trailOnset: TrailOnset;
  indexedLineageCount: number;
  lineageColorEnabled: boolean;
  deathLineagesEnabled: boolean;
  lineageMixAmount: number;
  backgroundColor: [number, number, number];
  lineageColors: [number, number, number][];
  monoColor: [number, number, number];
  monoColorEnabled: boolean;
  ageGradient: CompiledAgeGradient;
  ageLoop: boolean;
  trailGradient: CompiledAgeGradient;
  trailLength: number;
  trailLoop: boolean;
  refractoryGradient: CompiledGradient;
  stateCount: number;
  glowEnabled: boolean;
  glowRadius: number;
  persistenceAmount: number;
  outputMode: VisualOutputMode;
};

export type PlanetViewSettings = {
  atmosphereMode: PlanetAtmosphereMode;
  spinRpm: number;
  tilt: number;
};

export type PlanetAtmosphereMode = 'none' | 'rim' | 'haze' | 'bulb';

export type GridMetrics = {
  columns: number;
  rows: number;
  cellSize: number;
  autoColumns: number;
  autoRows: number;
  maxColumns: number;
  maxRows: number;
  viewportWidth?: number;
  viewportHeight?: number;
};

export type GridResolutionMode = 'manual' | 'auto-odd' | 'auto-even';

export type GridResolutionSettings = {
  mode: GridResolutionMode;
  manualColumns: number;
  manualRows: number;
};

export type ViewportPoint = {
  x: number;
  y: number;
};

type BrushStampBase = {
  shape: BrushShape;
  mask?: BrushMaskData | null;
  lineageId: number;
  x: number;
  y: number;
  size: number;
};

export type BrushStamp = BrushStampBase & (
  | {
      operation: 'paint';
      payload: BrushStampPayload;
    }
  | {
      operation: 'erase';
      payload: null;
    }
);

export type BrushOperation = BrushStamp['operation'];

export type PreviewOverlay = {
  visible: boolean;
  shape: BrushShape;
  mask?: BrushMaskData | null;
  x: number;
  y: number;
  size: number;
};

export type SeedPreviewOverlay = {
  inspectionMode: SeedPreviewInspectionMode;
  visible: boolean;
  source: SeedSource | null;
};

/** Selection image output at a whole number of pixels per cell. */
export type SelectionImageRequest = {
  bounds: GridRect;
  pixelsPerCell: number;
};

/** A composition change caused by a simulation step, or by anything else. */
export type SelectionFrameKind = 'step' | 'edit';

export type SelectionCaptureOptions = {
  bounds: GridRect;
  pixelsPerCell: number;
  /** Asked at render time; declining skips that frame's GPU work. */
  shouldCapture: (kind: SelectionFrameKind) => boolean;
  /** Receives queued top-down RGBA readbacks in render order. */
  onFrame: (pixels: Promise<Uint8Array>, kind: SelectionFrameKind) => void;
  /** The grid or view can no longer provide this selection. */
  onEnd: (reason: string) => void;
};
