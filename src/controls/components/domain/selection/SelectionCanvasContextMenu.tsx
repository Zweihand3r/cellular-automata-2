import { useEffect, type RefObject } from 'react';
import { useGridSelectionStore } from '../../../../state/useGridSelectionStore';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import type { PopoverAnchorPoint } from '../../../hooks/useAnchoredPopover';
import { PointPopover } from '../../ui/PointPopover';
import { SelectionActionsContent } from './SelectionActionsContent';
import './SelectionCanvasContextMenu.css';

export function SelectionCanvasContextMenu({
  canvasRef,
  onClose,
  point,
}: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onClose: () => void;
  point: PopoverAnchorPoint;
}) {
  useEffect(() => {
    const unsubscribeSelection = useGridSelectionStore.subscribe((state, previous) => {
      if (state.bounds !== previous.bounds) onClose();
    });
    const unsubscribeInstrument = useInstrumentStore.subscribe((state, previous) => {
      if (state.activeCanvasTool !== 'selection' || state.displayMode !== 'flat'
        || state.viewportZoom !== previous.viewportZoom) onClose();
    });
    return () => { unsubscribeSelection(); unsubscribeInstrument(); };
  }, [onClose]);

  return <PointPopover point={point} focusReturnRef={canvasRef} onClose={onClose}
    label="Selection actions" className="selection-canvas-context-menu">
    {({ closePopover }) => <SelectionActionsContent closePopover={closePopover} includeClear />}
  </PointPopover>;
}
