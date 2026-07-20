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
  const labelId = 'lineage-strength-label';

  return (
    <div className="control-row lineage-strength-control">
      <span id={labelId} className="lineage-strength-label">{label}</span>
      <Slider
        aria-labelledby={labelId}
        min="0"
        max="1"
        step="0.01"
        value={lineageMixAmount}
        onChange={(event) => setLineageMixAmount(Number(event.currentTarget.value))}
      />
      <output>{Math.round(lineageMixAmount * 100)}%</output>
    </div>
  );
}
