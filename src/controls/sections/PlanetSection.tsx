import { Globe2 } from 'lucide-react';
import {
  MAX_PLANET_SPIN_RPM,
  MIN_PLANET_SPIN_RPM,
} from '../../constants/defaults';
import { PLANET_DETAIL_OPTIONS } from '../../constants/options';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/CollapsibleSection';

export function PlanetSection() {
  const planetMapWidth = useInstrumentStore((state) => state.planetMapWidth);
  const planetSpinRpm = useInstrumentStore((state) => state.planetSpinRpm);
  const setPlanetMapWidth = useInstrumentStore((state) => state.setPlanetMapWidth);
  const setPlanetSpinRpm = useInstrumentStore((state) => state.setPlanetSpinRpm);

  return (
    <CollapsibleSection icon={Globe2} sectionId="planet" title="Planet">
      <label className="planet-detail-row">
        <span>Detail</span>
        <select
          className="visual-select"
          value={planetMapWidth}
          onChange={(event) => setPlanetMapWidth(Number(event.currentTarget.value))}
        >
          {PLANET_DETAIL_OPTIONS.map((detail) => (
            <option key={detail} value={detail}>
              {detail} x {detail / 2}
            </option>
          ))}
        </select>
      </label>

      <label className="control-row">
        <span>Spin</span>
        <input
          type="range"
          min={MIN_PLANET_SPIN_RPM}
          max={MAX_PLANET_SPIN_RPM}
          step="0.1"
          value={planetSpinRpm}
          onChange={(event) => setPlanetSpinRpm(Number(event.currentTarget.value))}
        />
        <output>{planetSpinRpm.toFixed(1)} rpm</output>
      </label>
    </CollapsibleSection>
  );
}
