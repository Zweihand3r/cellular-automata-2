import { Globe2, Map } from 'lucide-react';
import {
  MAX_PLANET_SPIN_RPM,
  MIN_PLANET_SPIN_RPM,
} from '../../constants/defaults';
import { PLANET_ATMOSPHERE_OPTIONS, PLANET_DETAIL_OPTIONS } from '../../constants/options';
import type { PlanetAtmosphereMode } from '../../simulation/engine/engineTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { IconButton } from '../components/IconButton';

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
    <CollapsibleSection icon={Globe2} sectionId="planet" title="Planet">
      <div className="planet-projection-row">
        <span>Projection</span>
        <div className="planet-projection-controls" role="group" aria-label="Planet projection">
          <IconButton
            ariaPressed={planetProjection === 'sphere'}
            className={`toggle-icon-button ${planetProjection === 'sphere' ? 'is-pressed' : ''}`}
            label="Show sphere"
            onClick={() => setPlanetProjection('sphere')}
          >
            <Globe2 size={17} strokeWidth={2.2} />
          </IconButton>
          <IconButton
            ariaPressed={planetProjection === 'plane'}
            className={`toggle-icon-button ${planetProjection === 'plane' ? 'is-pressed' : ''}`}
            label="Show flat map"
            onClick={() => setPlanetProjection('plane')}
          >
            <Map size={17} strokeWidth={2.2} />
          </IconButton>
        </div>
      </div>

      <label className="planet-detail-row">
        <span>Atmosphere</span>
        <select
          className="visual-select"
          value={planetAtmosphereMode}
          onChange={(event) =>
            setPlanetAtmosphereMode(event.currentTarget.value as PlanetAtmosphereMode)
          }
        >
          {PLANET_ATMOSPHERE_OPTIONS.map((mode) => (
            <option key={mode} value={mode}>
              {formatAtmosphereMode(mode)}
            </option>
          ))}
        </select>
      </label>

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

function formatAtmosphereMode(mode: PlanetAtmosphereMode) {
  return mode.charAt(0).toUpperCase() + mode.slice(1);
}
