import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';

export type VolumeAtlasLayout = {
  atlasHeight: number;
  atlasWidth: number;
  dimensions: VolumeGridDimensions;
  tileColumns: number;
  tileRows: number;
};

export function createVolumeAtlasLayout(
  dimensions: VolumeGridDimensions,
): VolumeAtlasLayout {
  const safeDimensions = {
    width: normalizeDimension(dimensions.width),
    height: normalizeDimension(dimensions.height),
    depth: normalizeDimension(dimensions.depth),
  };
  const tileColumns = Math.ceil(Math.sqrt(safeDimensions.depth));
  const tileRows = Math.ceil(safeDimensions.depth / tileColumns);

  return {
    atlasHeight: safeDimensions.height * tileRows,
    atlasWidth: safeDimensions.width * tileColumns,
    dimensions: safeDimensions,
    tileColumns,
    tileRows,
  };
}

export function getVolumeAtlasDataIndex(
  layout: VolumeAtlasLayout,
  x: number,
  y: number,
  z: number,
) {
  const tileX = z % layout.tileColumns;
  const tileY = Math.floor(z / layout.tileColumns);
  const atlasX = tileX * layout.dimensions.width + x;
  const atlasY = tileY * layout.dimensions.height + y;

  return (atlasY * layout.atlasWidth + atlasX) * 4;
}

function normalizeDimension(dimension: number) {
  return Math.max(1, Math.floor(dimension));
}
