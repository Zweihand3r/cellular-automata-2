import { useMemo } from 'react';
import { createSelectionPreviewPixels } from '../../../../simulation/selection/selectionPreview';
import { useGridSelectionStore } from '../../../../state/useGridSelectionStore';
import { useUiStore } from '../../../../state/useUiStore';
import { parseHexColor } from '../../../../utilities/colorUtils';
import { ControlSummary } from '../../layout/ControlSummary';
import { Button } from '../../ui/Button';
import { SelectionActionsPopover } from './SelectionActionsPopover';
import { SelectionPreview } from './SelectionPreview';
import './SelectionInspectionControls.css';

export function SelectionInspectionControls() {
  const bounds = useGridSelectionStore((state) => state.bounds);
  const capture = useGridSelectionStore((state) => state.capture);
  const error = useGridSelectionStore((state) => state.error);
  const clearSelection = useGridSelectionStore((state) => state.clearSelection);
  const setPreviewInView = useGridSelectionStore((state) => state.setPreviewInView);
  const primaryColor = useUiStore((state) => state.primaryColor);
  const preview = useMemo(() => capture
    ? createSelectionPreviewPixels(capture, parseHexColor('#e9eef0'), parseHexColor(primaryColor))
    : null, [capture, primaryColor]);

  return <>
    {bounds && <ControlSummary title={`${bounds.width} × ${bounds.height} cells`}
      detail={<span className="selection-inspection-counts">
        <span className="selection-inspection-live">{preview?.livingCells ?? 0} live</span>
        {' · '}
        <span className="selection-inspection-refractory">{preview?.refractoryCells ?? 0} refractory</span>
      </span>}>
      <div className="selection-inspection-actions">
        <Button onClick={clearSelection}>Clear</Button>
        <SelectionActionsPopover />
      </div>
    </ControlSummary>}
    <SelectionPreview bounds={bounds} capture={capture} error={error}
      onPreviewInView={setPreviewInView} preview={preview} />
  </>;
}
