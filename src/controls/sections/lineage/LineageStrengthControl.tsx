import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { Slider } from '../../components/Slider';

export type LineageStrengthControlProps = {
  label?: string;
};

export function LineageStrengthControl({
  label = 'Lineage strength',
}: LineageStrengthControlProps) {
  const lineageMixAmount = useInstrumentStore((state) => state.lineageMixAmount);
  const setLineageMixAmount = useInstrumentStore((state) => state.setLineageMixAmount);

  return (
    <label className="control-row lineage-strength-control">
      <span>{label}</span>
      <Slider
        min="0"
        max="1"
        step="0.01"
        value={lineageMixAmount}
        onChange={(event) => setLineageMixAmount(Number(event.currentTarget.value))}
      />
      <output>{Math.round(lineageMixAmount * 100)}%</output>
    </label>
  );
}
