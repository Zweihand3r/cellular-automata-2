import { Palette } from 'lucide-react';
import { type ShadingMode } from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { SectionHeading } from '../components/SectionHeading';
import { AgeVisualControls } from './visual/AgeVisualControls';
import { DecayVisualControls } from './visual/DecayVisualControls';
import { MonoVisualControls } from './visual/MonoVisualControls';
import { TrailVisualControls } from './visual/TrailVisualControls';
import './VisualSection.css';

export type VisualSectionProps = {
  onAgePresetsOpen: () => void;
  onDecayPresetsOpen: () => void;
};

export function VisualSection({ onAgePresetsOpen, onDecayPresetsOpen }: VisualSectionProps) {
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const setShadingMode = useInstrumentStore((state) => state.setShadingMode);

  return (
    <div className={`control-group visual-section is-${shadingMode}`}>
      <SectionHeading icon={Palette}>Visual</SectionHeading>

      <label className="color-row">
        <span>Background</span>
        <input
          type="color"
          value={backgroundColor}
          onChange={(event) => setBackgroundColor(event.currentTarget.value)}
        />
      </label>

      <label className="select-row">
        <span>Shading</span>
        <select
          className="visual-select"
          value={shadingMode}
          onChange={(event) => setShadingMode(event.currentTarget.value as ShadingMode)}
        >
          <option value="mono">Mono</option>
          <option value="age">Age Based</option>
          <option value="decay">Decay</option>
        </select>
      </label>

      {shadingMode === 'mono' && <MonoVisualControls />}
      {shadingMode === 'age' && (
        <AgeVisualControls
          onAgePresetsOpen={onAgePresetsOpen}
          variant="compact"
        />
      )}
      {shadingMode === 'decay' && (
        <DecayVisualControls
          onDecayPresetsOpen={onDecayPresetsOpen}
          variant="compact"
        />
      )}

      {shadingMode !== 'decay' && <TrailVisualControls />}
    </div>
  );
}
