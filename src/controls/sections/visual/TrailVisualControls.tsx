import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlRow } from '../../components/layout/ControlRow';
import { Slider } from '../../components/ui/Slider';

export function TrailVisualControls() {
  const trailAmount = useInstrumentStore((state) => state.trailAmount);
  const setTrailAmount = useInstrumentStore((state) => state.setTrailAmount);

  return (
    <ControlRow as="label" className="trail-controls">
      <span>Trails</span>
      <Slider
        min="0"
        max="1"
        step="0.01"
        value={trailAmount}
        onChange={(event) => setTrailAmount(Number(event.currentTarget.value))}
      />
      <output>{Math.round(trailAmount * 100)}%</output>
    </ControlRow>
  );
}
