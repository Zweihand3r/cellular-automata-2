import {
  selectHasMultipleLineages,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import { ButtonGroup, ButtonGroupToggle } from '../../components/ui/ButtonGroup';
import './SeedLineageStampControl.css';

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
    <div className="seed-lineage-stamp-control">
      <span>{label}</span>
      <ButtonGroup
        ariaLabel={`${label} options`}
        sizing="content"
      >
        <ButtonGroupToggle
          disabled={disabled}
          pressed={seedLineageStampMode === 'all'}
          onToggle={() => setSeedLineageStampMode('all')}
        >
          All
        </ButtonGroupToggle>
        <ButtonGroupToggle
          disabled={disabled}
          pressed={seedLineageStampMode === 'selected'}
          onToggle={() => setSeedLineageStampMode('selected')}
        >
          Selected
        </ButtonGroupToggle>
      </ButtonGroup>
    </div>
  );
}
