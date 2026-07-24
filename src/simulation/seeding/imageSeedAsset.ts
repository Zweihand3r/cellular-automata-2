import type { ImageSeedAsset } from './seedTypes';

let nextImageSeedRevision = 1;

export async function decodeImageSeedFile(file: File): Promise<ImageSeedAsset> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  });

  return {
    bitmap,
    fileName: file.name,
    height: bitmap.height,
    revision: nextImageSeedRevision++,
    width: bitmap.width,
  };
}

export function disposeImageSeedAsset(asset: ImageSeedAsset | null) {
  asset?.bitmap.close();
}
