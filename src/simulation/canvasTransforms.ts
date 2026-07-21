export type CanvasTransformType = 'invert' | 'flip-x' | 'flip-y';

export function canvasTransformToUniform(transformType: CanvasTransformType) {
  switch (transformType) {
    case 'flip-x':
      return 1;
    case 'flip-y':
      return 2;
    case 'invert':
    default:
      return 0;
  }
}
