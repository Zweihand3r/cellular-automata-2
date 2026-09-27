import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { CompactCellSizingSummaryView } from './CompactCellSizingSummaryView';

export function CompactCellSizingSummary() {
  const cellSizing = useInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const setCellSizingEnabled = useInstrumentStore(
    (state) => state.setCellSizingEnabled,
  );
  const setCellSizingMode = useInstrumentStore(
    (state) => state.setCellSizingMode,
  );

  return (
    <CompactCellSizingSummaryView
      cellSizing={cellSizing}
      enabled={cellSizingEnabled}
      onEnabledChange={setCellSizingEnabled}
      onModeChange={setCellSizingMode}
    />
  );
}
