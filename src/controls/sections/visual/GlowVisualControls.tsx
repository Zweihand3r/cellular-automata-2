import {
  MAX_GLOW_RADIUS,
  MIN_GLOW_RADIUS,
} from '../../../constants/visualEffects';
import {
  selectLivingCellColorsVisible,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { ControlRow } from '../../components/layout/ControlRow';
import { Slider } from '../../components/ui/Slider';
import { VisibilityButtonToggle } from '../../components/ui/VisibilityButtonToggle';

export function GlowVisualControls() {
  const glowEnabled = useInstrumentStore((state) => state.glowEnabled);
  const glowRadius = useInstrumentStore((state) => state.glowRadius);
  const livingCellColorsVisible = useInstrumentStore(
    selectLivingCellColorsVisible,
  );
  const setGlowEnabled = useInstrumentStore((state) => state.setGlowEnabled);
  const setGlowRadius = useInstrumentStore((state) => state.setGlowRadius);
  const radiusDisabled = !glowEnabled || !livingCellColorsVisible;

  return (
    <>
      <ControlFieldRow label="Living-cell glow">
        <VisibilityButtonToggle
          enabled={glowEnabled}
          subject="living-cell glow"
          onToggle={() => setGlowEnabled(!glowEnabled)}
        />
      </ControlFieldRow>

      <ControlRow as="label">
        <span>Radius</span>
        <Slider
          aria-label="Living-cell glow radius"
          disabled={radiusDisabled}
          max={MAX_GLOW_RADIUS}
          min={MIN_GLOW_RADIUS}
          step="1"
          value={glowRadius}
          onChange={(event) => setGlowRadius(Number(event.currentTarget.value))}
        />
        <output>{glowRadius} {glowRadius === 1 ? 'cell' : 'cells'}</output>
      </ControlRow>

      {glowEnabled && !livingCellColorsVisible && (
        <ControlOverrideNote>
          Living-cell glow requires Alive color or Age.
        </ControlOverrideNote>
      )}
    </>
  );
}
