import {
  selectHasMultipleLineages,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import {
  SeedLineageStampControlView,
} from '../../components/domain/seeding/SeedLineageStampControlView';

export type SeedLineageStampControlProps = {
  hideWhenSingleLineage?: boolean;
  label?: string;
};

export function SeedLineageStampControl({
  hideWhenSingleLineage = false,
  label = 'Lineage Stamp',
}: SeedLineageStampControlProps) {
  const lineageFeaturesAvailable = useInstrumentStore(
    selectHasMultipleLineages,
  );
  const seedLineageStampMode = useInstrumentStore((state) => state.seedLineageStampMode);
  const setSeedLineageStampMode = useInstrumentStore(
    (state) => state.setSeedLineageStampMode,
  );
  const disabled = !lineageFeaturesAvailable;

  if (hideWhenSingleLineage && disabled) {
    return null;
  }

  return (
    <SeedLineageStampControlView
      disabled={disabled}
      label={label}
      mode={seedLineageStampMode}
      onModeChange={setSeedLineageStampMode}
    />
  );
}
