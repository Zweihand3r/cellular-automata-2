import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlRow } from '../../components/layout/ControlRow';
import { Slider } from '../../components/ui/Slider';

export function PersistenceVisualControls() {
  const persistenceAmount = useInstrumentStore((state) => state.persistenceAmount);
  const setPersistenceAmount = useInstrumentStore(
    (state) => state.setPersistenceAmount,
  );
  const persistenceLabel = persistenceAmount === 0
    ? 'Off'
    : `${Math.round(persistenceAmount * 100)}%`;

  return (
    <ControlRow as="label" className="persistence-controls">
      <span>Persistence</span>
      <Slider
        min="0"
        max="1"
        step="0.01"
        value={persistenceAmount}
        onChange={(event) => setPersistenceAmount(Number(event.currentTarget.value))}
      />
      <output>{persistenceLabel}</output>
    </ControlRow>
  );
}
