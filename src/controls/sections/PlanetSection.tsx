import { Globe2, Map } from 'lucide-react';
import {
  MAX_PLANET_SPIN_RPM,
  MIN_PLANET_SPIN_RPM,
} from '../../constants/defaults';
import { PLANET_ATMOSPHERE_OPTIONS, PLANET_DETAIL_OPTIONS } from '../../constants/options';
import type { PlanetAtmosphereMode } from '../../simulation/engine/engineTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlRow } from '../components/layout/ControlRow';
import { Select } from '../components/ui/Select';
import { Slider } from '../components/ui/Slider';
import { Toggle } from '../components/ui/Toggle';
import './PlanetSection.css';

export function PlanetSection() {
  const planetAtmosphereMode = useInstrumentStore((state) => state.planetAtmosphereMode);
  const planetMapWidth = useInstrumentStore((state) => state.planetMapWidth);
  const planetProjection = useInstrumentStore((state) => state.planetProjection);
  const planetSpinRpm = useInstrumentStore((state) => state.planetSpinRpm);
  const setPlanetAtmosphereMode = useInstrumentStore((state) => state.setPlanetAtmosphereMode);
  const setPlanetMapWidth = useInstrumentStore((state) => state.setPlanetMapWidth);
  const setPlanetProjection = useInstrumentStore((state) => state.setPlanetProjection);
  const setPlanetSpinRpm = useInstrumentStore((state) => state.setPlanetSpinRpm);

  return (
    <CollapsibleSection sectionId="planet" title="Planet">
      <div className="planet-projection-row">
        <span>Projection</span>
        <div className="planet-projection-controls" role="group" aria-label="Planet projection">
          <Toggle
            aria-label="Show sphere"
            icon={<Globe2 size={17} strokeWidth={2.2} />}
            pressed={planetProjection === 'sphere'}
            onToggle={() => setPlanetProjection('sphere')}
          />
          <Toggle
            aria-label="Show flat map"
            icon={<Map size={17} strokeWidth={2.2} />}
            pressed={planetProjection === 'plane'}
            onToggle={() => setPlanetProjection('plane')}
          />
        </div>
      </div>

      <div className="planet-detail-row">
        <span>Atmosphere</span>
        <Select
          ariaLabel="Planet atmosphere"
          value={planetAtmosphereMode}
          options={PLANET_ATMOSPHERE_OPTIONS.map((mode) => ({
            value: mode,
            label: formatAtmosphereMode(mode),
          }))}
          onChange={(nextMode) => setPlanetAtmosphereMode(nextMode as PlanetAtmosphereMode)}
        />
      </div>

      <div className="planet-detail-row">
        <span>Detail</span>
        <Select
          ariaLabel="Planet map detail"
          value={planetMapWidth}
          options={PLANET_DETAIL_OPTIONS.map((detail) => ({
            value: detail,
            label: `${detail} x ${detail / 2}`,
          }))}
          onChange={setPlanetMapWidth}
        />
      </div>

      <ControlRow as="label">
        <span>Spin</span>
        <Slider
          min={MIN_PLANET_SPIN_RPM}
          max={MAX_PLANET_SPIN_RPM}
          step="0.1"
          value={planetSpinRpm}
          onChange={(event) => setPlanetSpinRpm(Number(event.currentTarget.value))}
        />
        <output>{planetSpinRpm.toFixed(1)} rpm</output>
      </ControlRow>
    </CollapsibleSection>
  );
}

function formatAtmosphereMode(mode: PlanetAtmosphereMode) {
  return mode.charAt(0).toUpperCase() + mode.slice(1);
}
