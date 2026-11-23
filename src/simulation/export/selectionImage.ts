import {
  NearestFilter,
  RGBAFormat,
  ShaderMaterial,
  UnsignedByteType,
  Vector2,
  type Texture,
  type Vector3,
  WebGLRenderTarget,
} from 'three';
import {
  MAX_SELECTION_IMAGE_PIXELS,
  type ImageExportSettings,
} from '../../constants/imageExport';
import type { EngineResources } from '../engine/core/EngineResources';
import type { GridRect } from '../selection/gridSelection';
import { fullscreenVertexShader } from '../shaders/fullscreenVertex';
import { selectionImageFragmentShader } from '../shaders/selectionImageFragment';
import { captureCanvasImage, type CanvasPixelSize } from './canvasImage';

type SelectionArea = {
  bounds: GridRect;
  grid: { columns: number; rows: number };
  size: CanvasPixelSize;
};

type SelectionPresentation = {
  cellBackgroundColor: Vector3;
  cellShape: number;
};

type SelectionImageOptions = SelectionArea & SelectionPresentation & {
  sourceTexture: Texture;
};

export type SelectionFrameRenderer = {
  readonly size: CanvasPixelSize;
  /**
   * Draws the selection from composed output and queues its readback before
   * returning, so later frames cannot change it. Resolves top-down RGBA.
   */
  render: (sourceTexture: Texture, presentation: SelectionPresentation) => Promise<Uint8Array>;
  dispose: () => void;
};

export async function captureSelectionImage(
  resources: EngineResources,
  { sourceTexture, cellBackgroundColor, cellShape, ...area }: SelectionImageOptions,
  settings: ImageExportSettings,
) {
  const { width, height } = area.size;
  assertSelectionSize(resources, area.size, 'The selection image is too large. Lower the Scale and try again.');
  const renderer = createSelectionFrameRenderer(resources, area);
  let readback;
  try {
    readback = renderer.render(sourceTexture, { cellBackgroundColor, cellShape });
  } finally {
    // The queued read owns its pixel buffer; release these before engine disposal can run.
    renderer.dispose();
  }

  const pixels = await readback.catch(() => {
    throw new Error('The selection image is not available for export.');
  });
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not prepare the selection image.');
  const image = context.createImageData(width, height);
  image.data.set(pixels);
  context.putImageData(image, 0, 0);
  return captureCanvasImage(canvas, settings);
}

/** Reusable target and material for repeated selection frames, such as a GIF recording. */
export function createSelectionFrameRenderer(
  resources: EngineResources,
  { bounds, grid, size }: SelectionArea,
): SelectionFrameRenderer {
  const { renderer } = resources;
  const { width, height } = size;
  const target = new WebGLRenderTarget(width, height, {
    format: RGBAFormat,
    type: UnsignedByteType,
    magFilter: NearestFilter,
    minFilter: NearestFilter,
    depthBuffer: false,
    stencilBuffer: false,
  });
  const material = new ShaderMaterial({
    vertexShader: fullscreenVertexShader,
    fragmentShader: selectionImageFragmentShader,
    uniforms: {
      sourceTexture: { value: null },
      selectionOrigin: { value: new Vector2(bounds.x / grid.columns, bounds.y / grid.rows) },
      selectionSize: { value: new Vector2(bounds.width / grid.columns, bounds.height / grid.rows) },
      gridSize: { value: new Vector2(grid.columns, grid.rows) },
      cellBackgroundColor: { value: null },
      cellShape: { value: 0 },
    },
    depthTest: false,
    depthWrite: false,
  });

  return {
    size,
    render: (sourceTexture, { cellBackgroundColor, cellShape }) => {
      const pixels = new Uint8Array(width * height * 4);
      const previousTarget = renderer.getRenderTarget();
      let readback;
      material.uniforms.sourceTexture.value = sourceTexture;
      material.uniforms.cellBackgroundColor.value = cellBackgroundColor;
      material.uniforms.cellShape.value = cellShape;

      try {
        resources.renderMaterial(material, target);
        // Queue a copy before yielding, independent of later frames or source-target changes.
        readback = renderer.readRenderTargetPixelsAsync(target, 0, 0, width, height, pixels);
      } finally {
        renderer.setRenderTarget(previousTarget);
      }

      return readback.then((result) => {
        if (result !== pixels) throw new Error('The selection is not available for export.');
        return flipRows(pixels, width, height);
      });
    },
    dispose: () => {
      target.dispose();
      material.dispose();
    },
  };
}

export function assertSelectionSize(resources: EngineResources, { width, height }: CanvasPixelSize, message: string) {
  const { maxTextureSize } = resources.renderer.capabilities;
  if (width > maxTextureSize || height > maxTextureSize || width * height > MAX_SELECTION_IMAGE_PIXELS) {
    throw new Error(message);
  }
}

/** GPU readback starts at the bottom row; images start at the top. */
function flipRows(pixels: Uint8Array, width: number, height: number) {
  const flipped = new Uint8Array(pixels.length);
  const rowBytes = width * 4;
  for (let y = 0; y < height; y += 1) {
    flipped.set(pixels.subarray((height - 1 - y) * rowBytes, (height - y) * rowBytes), y * rowBytes);
  }
  return flipped;
}
