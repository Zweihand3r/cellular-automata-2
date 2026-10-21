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

type SelectionImageOptions = {
  sourceTexture: Texture;
  bounds: GridRect;
  grid: { columns: number; rows: number };
  size: CanvasPixelSize;
  cellBackgroundColor: Vector3;
  cellShape: number;
};

export async function captureSelectionImage(
  resources: EngineResources,
  { sourceTexture, bounds, grid, size, cellBackgroundColor, cellShape }: SelectionImageOptions,
  settings: ImageExportSettings,
) {
  const { renderer } = resources;
  const { width, height } = size;
  if (width > renderer.capabilities.maxTextureSize || height > renderer.capabilities.maxTextureSize
    || width * height > MAX_SELECTION_IMAGE_PIXELS) {
    throw new Error('The selection image is too large. Zoom out and try again.');
  }

  const pixels = new Uint8Array(width * height * 4);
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
      sourceTexture: { value: sourceTexture },
      selectionOrigin: { value: new Vector2(bounds.x / grid.columns, bounds.y / grid.rows) },
      selectionSize: { value: new Vector2(bounds.width / grid.columns, bounds.height / grid.rows) },
      gridSize: { value: new Vector2(grid.columns, grid.rows) },
      cellBackgroundColor: { value: cellBackgroundColor },
      cellShape: { value: cellShape },
    },
    depthTest: false,
    depthWrite: false,
  });

  const previousTarget = renderer.getRenderTarget();
  let readback;
  try {
    try {
      resources.renderMaterial(material, target);
      // Queue a copy before yielding, independent of later frames or source-target changes.
      readback = renderer.readRenderTargetPixelsAsync(target, 0, 0, width, height, pixels);
    } finally {
      renderer.setRenderTarget(previousTarget);
    }
  } finally {
    // The queued read owns its pixel buffer; release these before engine disposal can run.
    target.dispose();
    material.dispose();
  }

  if (await readback !== pixels) {
    throw new Error('The selection image is not available for export.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not prepare the selection image.');
  const image = context.createImageData(width, height);
  const rowBytes = width * 4;
  for (let y = 0; y < height; y += 1) {
    // GPU readback starts at the bottom; ImageData starts at the top.
    image.data.set(pixels.subarray((height - 1 - y) * rowBytes, (height - y) * rowBytes), y * rowBytes);
  }
  context.putImageData(image, 0, 0);
  return captureCanvasImage(canvas, settings);
}
