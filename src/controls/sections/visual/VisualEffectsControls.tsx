import { GlowVisualControls } from './GlowVisualControls';
import { PersistenceVisualControls } from './PersistenceVisualControls';
import './VisualEffectsControls.css';

export function VisualEffectsControls() {
  return (
    <div className="visual-effects-controls">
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
    </div>
  );
}
