import { selectScenePlain, useInstrumentStore } from '../../../../state/useInstrumentStore';
import {
  ControlOverrideNote,
  ControlOverrideNoteButton,
} from '../../layout/ControlOverrideNote';

/** Shown in Visual controls while Scene's Clay hides the palette colors being edited. */
export function SceneClayNote() {
  const visible = useInstrumentStore((state) => (
    state.displayMode === 'spatial' && state.sceneClayEnabled && !selectScenePlain(state)
  ));
  const setClay = useInstrumentStore((state) => state.setSceneClayEnabled);

  if (!visible) return null;

  return (
    <ControlOverrideNote>
      Clay is hiding palette colors.{' '}
      <ControlOverrideNoteButton
        aria-label="Turn off Clay"
        onClick={() => setClay(false)}
      >
        Turn off
      </ControlOverrideNoteButton>
    </ControlOverrideNote>
  );
}
