import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { SceneClayNoteView } from '../components/domain/scene/SceneClayNote';

/** Shown in Volume Visual controls while Scene's Clay hides the palette colors being edited. */
export function VolumeClayNote() {
  const clay = useVolumeInstrumentStore((state) => state.clayEnabled);
  const setClay = useVolumeInstrumentStore((state) => state.setClayEnabled);

  if (!clay) return null;

  return <SceneClayNoteView onTurnOff={() => setClay(false)} />;
}
