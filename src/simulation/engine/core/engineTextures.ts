import {
  DataTexture,
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
} from 'three';
import type { BrushMaskData, BrushShape } from '../../brush/brushTypes';

export function brushShapeToUniform(shape: BrushShape) {
  switch (shape) {
    case 'diamond':
      return 1;
    case 'circle':
      return 2;
    case 'custom':
    case 'pattern':
      return 0;
    case 'square':
    default:
      return 0;
  }
}

export function createMaskTexture(mask: BrushMaskData) {
  const textureData = new Uint8Array(mask.width * mask.height * 4);

  for (let index = 0; index < mask.data.length; index += 1) {
    const textureIndex = index * 4;
    const value = mask.data[index];

    textureData[textureIndex] = value;
    textureData[textureIndex + 1] = value;
    textureData[textureIndex + 2] = value;
    textureData[textureIndex + 3] = 255;
  }

  const texture = new DataTexture(
    textureData,
    mask.width,
    mask.height,
    RGBAFormat,
    UnsignedByteType,
  );
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.needsUpdate = true;

  return texture;
}
