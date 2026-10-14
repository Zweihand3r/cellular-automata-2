import {
  SELECTION_RESIZE_HANDLE_INSET_PX,
  SELECTION_RESIZE_HANDLE_SIZE_PX,
  SELECTION_RESIZE_HANDLE_STROKE_PX,
} from '../../constants/selection';

/** CSS pixel dimensions shared by the grip renderer and its pointer hit area. */
export function getSelectionResizeHandleGeometry(width: number, height: number) {
  const shortSide = Math.max(0, Math.min(width, height));
  const size = Math.min(SELECTION_RESIZE_HANDLE_SIZE_PX, shortSide * 0.22);

  return {
    size,
    inset: Math.min(SELECTION_RESIZE_HANDLE_INSET_PX, shortSide * 0.1),
    stroke: Math.min(SELECTION_RESIZE_HANDLE_STROKE_PX, size * 0.16),
  };
}
