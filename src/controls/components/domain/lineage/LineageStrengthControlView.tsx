import { useId } from 'react';
import { ControlRow } from '../../layout/ControlRow';
import { Slider } from '../../ui/Slider';
import './LineageStrengthControlView.css';

export function LineageStrengthControlView({
  label = 'Lineage strength',
  onChange,
  value,
}: {
  label?: string;
  onChange: (value: number) => void;
  value: number;
}) {
  const labelId = useId();

  return (
    <ControlRow className="lineage-strength-control">
      <span id={labelId} className="lineage-strength-label">{label}</span>
      <Slider
        aria-labelledby={labelId}
        min="0"
        max="1"
        step="0.01"
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
      <output>{Math.round(value * 100)}%</output>
    </ControlRow>
  );
}
