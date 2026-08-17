import { Globe2, Map, Rotate3D } from 'lucide-react';
import {
  MAX_PLANET_SPIN_RPM,
  MIN_PLANET_SPIN_RPM,
} from '../../constants/defaults';
import { PLANET_ATMOSPHERE_OPTIONS, PLANET_DETAIL_OPTIONS } from '../../constants/options';
import type {
  PlanetAtmosphereMode,
  PlanetProjectionMode,
} from '../../simulation/engine/engineTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlRow } from '../components/layout/ControlRow';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { ToolbarSliderPopover } from '../components/ui/ToolbarSliderPopover';
import { Toggle } from '../components/ui/Toggle';
import './PlanetSection.css';

const PLANET_PROJECTION_OPTIONS = [
  { value: 'sphere', label: 'Sphere' },
  { value: 'plane', label: 'Map' },
] as const;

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
    <CollapsibleSection
      controls={[
        {
          id: 'planet-projection',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Planet projection"
              maxWidth={60}
              options={PLANET_PROJECTION_OPTIONS}
              value={planetProjection}
              onChange={(nextProjection) => setPlanetProjection(
                nextProjection as PlanetProjectionMode,
              )}
            />
          ),
        },
        {
          id: 'planet-spin',
          visibility: 'collapsed',
          content: (
            <ToolbarSliderPopover
              ariaValueText={`${planetSpinRpm.toFixed(1)} revolutions per minute`}
              icon={Rotate3D}
              label={`Adjust planet spin, ${planetSpinRpm.toFixed(1)} rpm`}
              max={MAX_PLANET_SPIN_RPM}
              min={MIN_PLANET_SPIN_RPM}
              output={`${planetSpinRpm.toFixed(1)} rpm`}
              popoverLabel="Spin"
              step={0.1}
              value={planetSpinRpm}
              onChange={setPlanetSpinRpm}
            />
          ),
        },
      ]}
      sectionId="planet"
      title="Planet"
    >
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
