import type { BrushMaskData, BrushShape } from '../../brush/brushTypes';
import type { AutomataEngine } from '../AutomataEngine';
import type { BrushCell } from './engineHookTypes';

export function updatePreviewOverlay(
  engine: AutomataEngine | null,
  brushEnabled: boolean,
  previewVisible: boolean,
  cell: BrushCell | null,
  brushSize: number,
  brushShape: BrushShape,
  customBrushMask: BrushMaskData | null,
) {
  if (!engine) {
    return;
  }

  engine.setPreviewOverlay({
    visible: brushEnabled && previewVisible && cell !== null,
    x: cell?.x ?? 0,
    y: cell?.y ?? 0,
    size: brushSize,
    shape: brushShape,
    mask: brushShape === 'custom' ? customBrushMask : null,
  });
}
