import { Brush, MousePointer2, Scan } from 'lucide-react';
import type { MouseEventHandler, RefObject } from 'react';
import type { CanvasTool } from '../../../../constants/canvasTools';
import { ExpandingToolbarRadioControl } from '../../ui/ExpandingToolbarRadioControl';

export function CanvasToolToolbarControl({
  buttonRef,
  tool,
  onBrushContextMenu,
  onExpandedChange,
  onSelectionContextMenu,
  onToolChange,
}: {
  buttonRef: RefObject<HTMLButtonElement | null>;
  tool: CanvasTool;
  onBrushContextMenu: MouseEventHandler<HTMLButtonElement>;
  onExpandedChange: (expanded: boolean) => void;
  onSelectionContextMenu: MouseEventHandler<HTMLButtonElement>;
  onToolChange: (tool: CanvasTool) => void;
}) {
  return (
    <ExpandingToolbarRadioControl<CanvasTool>
      buttonRef={buttonRef}
      expandLabel="Canvas tools"
      label="Canvas tool"
      options={[
        {
          value: 'none',
          label: 'Pointer',
          icon: <MousePointer2 aria-hidden="true" size={18} strokeWidth={2.25} />,
        },
        {
          value: 'selection',
          label: 'Selection',
          icon: <Scan aria-hidden="true" size={18} strokeWidth={2.25} />,
          contextMenuLabel: 'Selection controls',
          onContextMenu: onSelectionContextMenu,
        },
        {
          value: 'brush',
          label: 'Brush',
          icon: <Brush aria-hidden="true" size={18} strokeWidth={2.25} />,
          contextMenuLabel: 'Brush controls',
          onContextMenu: onBrushContextMenu,
        },
      ]}
      value={tool}
      onChange={onToolChange}
      onExpandedChange={onExpandedChange}
    />
  );
}
