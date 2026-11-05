import { Amphora } from 'lucide-react';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { ToolbarToggle } from '../../ui/ToolbarToggle';

/** Compact Clay on/off toggle, shared by the Scene header and 2.5D toolbar. */
export function SceneClayToolbarToggle({ className }: { className?: string }) {
  const clay = useInstrumentStore((state) => state.sceneClayEnabled);
  const setClay = useInstrumentStore((state) => state.setSceneClayEnabled);

  return (
    <ToolbarToggle
      className={className}
      label="Use clay"
      pressed={clay}
      pressedLabel="Use palette colors"
      onToggle={() => setClay(!clay)}
    >
      <Amphora aria-hidden="true" size={16} strokeWidth={2.25} />
    </ToolbarToggle>
  );
}
