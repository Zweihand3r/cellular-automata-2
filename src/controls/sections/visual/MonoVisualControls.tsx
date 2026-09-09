import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { MonoVisualControlsView } from '../../components/domain/visual/MonoVisualControlsView';

export function MonoVisualControls() {
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const monoColorEnabled = useInstrumentStore((state) => state.monoColorEnabled);
  const setMonoColor = useInstrumentStore((state) => state.setMonoColor);
  const setMonoColorEnabled = useInstrumentStore(
    (state) => state.setMonoColorEnabled,
  );

  return (
    <MonoVisualControlsView
      color={monoColor}
      visibilityControl={{
        enabled: monoColorEnabled,
        onToggle: () => setMonoColorEnabled(!monoColorEnabled),
      }}
      onChange={setMonoColor}
    />
  );
}
