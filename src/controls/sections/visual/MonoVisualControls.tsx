import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { MonoVisualControlsView } from '../../components/domain/visual/MonoVisualControlsView';

export function MonoVisualControls() {
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const setMonoColor = useInstrumentStore((state) => state.setMonoColor);

  return <MonoVisualControlsView color={monoColor} onChange={setMonoColor} />;
}
