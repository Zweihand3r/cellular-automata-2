import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { GlowVisualControls } from './GlowVisualControls';
import { PersistenceVisualControls } from './PersistenceVisualControls';
import './VisualEffectsControls.css';

export function VisualEffectsControls() {
  const cellSizingEnabled = useInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const form = useInstrumentStore((state) => state.sceneForm);
  const planetSurface = useInstrumentStore((state) => state.planetSurfaceType);
  const effectsPaused = (displayMode === 'spatial' && (form === 'plane' || planetSurface === 'smooth'))
    || (cellSizingEnabled && displayMode === 'flat');

  return (
    <div className="visual-effects-controls">
      {effectsPaused && (
        <ControlOverrideNote>
          {displayMode === 'spatial'
            ? 'Glow and Persistence are paused on raised surfaces.'
            : 'Glow and Persistence are paused while cell sizing is enabled.'}
        </ControlOverrideNote>
      )}
      <fieldset
        className="visual-effects-fields"
        disabled={effectsPaused}
      >
        <div
          aria-label="Living-cell glow"
          className="visual-effect-control-group"
          role="group"
        >
          <GlowVisualControls />
        </div>
        <div
          aria-label="Persistence"
          className="visual-effect-control-group"
          role="group"
        >
          <PersistenceVisualControls />
        </div>
      </fieldset>
    </div>
  );
}
