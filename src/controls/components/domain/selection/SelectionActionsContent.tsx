import { Circle, ImageDown, Plus, Square, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useGridSelectionStore } from '../../../../state/useGridSelectionStore';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useUserPatternStore } from '../../../../state/useUserPatternStore';
import {
  getSelectionOutputSize,
  getSelectionPixelsPerCell,
  isGifSizeAllowed,
  isSelectionImageSizeAllowed,
  useCanvasExportStore,
} from '../../../../state/useCanvasExportStore';
import { ControlPopover, type ControlPopoverButtonItem } from '../../ui/control-popover/ControlPopover';
import type { PopoverTriggerContentRenderProps } from '../../ui/PopoverTrigger';
import { UserPatternCaptureForm } from '../patterns/UserPatternCaptureForm';

export function SelectionActionsContent({
  closePopover,
  includeClear = false,
}: PopoverTriggerContentRenderProps & { includeClear?: boolean }) {
  const [addingPattern, setAddingPattern] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const bounds = useGridSelectionStore((state) => state.bounds);
  const hasSelection = bounds !== null;
  const clearSelection = useGridSelectionStore((state) => state.clearSelection);
  const flat = useInstrumentStore((state) => state.displayMode === 'flat');
  const busy = useUserPatternStore((state) => state.busy);
  const isExporting = useCanvasExportStore((state) => state.isExporting);
  const selectionSize = useCanvasExportStore((state) => state.selectionSize);
  const saveSelectionPng = useCanvasExportStore((state) => state.saveSelectionPng);
  const scaleSetting = useCanvasExportStore((state) => state.selectionPixelsPerCell);
  const recordingStatus = useCanvasExportStore((state) => state.recordingStatus);
  const recordingArea = useCanvasExportStore((state) => state.recordingArea);
  const toggleSelectionGif = useCanvasExportStore((state) => state.toggleSelectionGif);
  // PNG and GIF share the Export section's Selection Scale.
  const output = bounds
    ? getSelectionOutputSize(bounds, getSelectionPixelsPerCell(scaleSetting, bounds, selectionSize))
    : null;
  const recordingGif = recordingArea === 'selection';
  const gifDisabled = recordingStatus === 'saving'
    || (recordingStatus !== 'idle' && !recordingGif)
    || (recordingStatus === 'idle' && (!flat || !selectionSize || !output || !isGifSizeAllowed(output)));

  useEffect(() => {
    actionsRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }, []);

  if (addingPattern) return <UserPatternCaptureForm closePopover={closePopover} />;

  const items: ControlPopoverButtonItem[] = [{
    id: 'add-pattern-from-selection',
    type: 'button',
    appearance: 'navigation',
    closeOnSelect: false,
    icon: <Plus aria-hidden="true" size={14} strokeWidth={2.2} />,
    label: 'Add to patterns…',
    disabled: !hasSelection || !flat || busy,
    onSelect: () => setAddingPattern(true),
  }, {
    id: 'save-selection-png',
    type: 'button',
    icon: <ImageDown aria-hidden="true" size={14} strokeWidth={2.2} />,
    label: 'Save PNG',
    disabled: !flat || !selectionSize || !output || !isSelectionImageSizeAllowed(output) || isExporting,
    onSelect: () => { void saveSelectionPng(); },
  }, {
    id: 'record-selection-gif',
    type: 'button',
    icon: recordingGif
      ? <Square aria-hidden="true" size={14} strokeWidth={2.2} />
      : <Circle aria-hidden="true" size={14} strokeWidth={2.2} />,
    label: recordingGif ? 'Stop GIF' : 'Record GIF',
    disabled: gifDisabled,
    onSelect: toggleSelectionGif,
  }];

  if (includeClear) items.push({
    id: 'clear-selection',
    type: 'button',
    icon: <X aria-hidden="true" size={14} strokeWidth={2.2} />,
    label: 'Clear selection',
    disabled: !hasSelection,
    onSelect: clearSelection,
  });

  return <div ref={actionsRef}>
    <ControlPopover groups={[{ id: 'selection-actions', items }]} onRequestClose={() => closePopover()} />
  </div>;
}
