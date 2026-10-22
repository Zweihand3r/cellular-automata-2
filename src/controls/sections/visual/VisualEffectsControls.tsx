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
  const effectsPaused = displayMode === 'landscape' || (cellSizingEnabled && displayMode === 'flat');

  return (
    <div className="visual-effects-controls">
      {effectsPaused && (
        <ControlOverrideNote>
          {displayMode === 'landscape'
            ? 'Glow and Persistence are paused in Landscape view.'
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
