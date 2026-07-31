import { hasMultipleLineages } from '../../constants/lineages';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import {
  SeedLineageStampControlView,
} from '../components/domain/seeding/SeedLineageStampControlView';

export function VolumeSeedLineageStampControl({
  hideWhenSingleLineage = false,
  label = 'Lineage Stamp',
}: {
  hideWhenSingleLineage?: boolean;
  label?: string;
}) {
  const lineages = useVolumeInstrumentStore((state) => state.lineages);
  const mode = useVolumeInstrumentStore(
    (state) => state.seedLineageStampMode,
  );
  const setMode = useVolumeInstrumentStore(
    (state) => state.setSeedLineageStampMode,
  );
  const disabled = !hasMultipleLineages(lineages);

  if (hideWhenSingleLineage && disabled) {
    return null;
  }

  return (
    <SeedLineageStampControlView
      disabled={disabled}
      label={label}
      mode={mode}
      onModeChange={setMode}
    />
  );
}
