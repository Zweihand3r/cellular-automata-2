import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { LineageStrengthControlView } from '../../components/domain/lineage/LineageStrengthControlView';

export type LineageStrengthControlProps = {
  label?: string;
};

export function LineageStrengthControl({
  label = 'Lineage strength',
}: LineageStrengthControlProps) {
  const lineageMixAmount = useInstrumentStore((state) => state.lineageMixAmount);
  const setLineageMixAmount = useInstrumentStore((state) => state.setLineageMixAmount);

  return (
    <LineageStrengthControlView
      label={label}
      value={lineageMixAmount}
      onChange={setLineageMixAmount}
    />
  );
}
