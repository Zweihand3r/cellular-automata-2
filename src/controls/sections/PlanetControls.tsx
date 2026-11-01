import { MAX_PLANET_SPIN_RPM, MIN_PLANET_SPIN_RPM } from '../../constants/defaults';
import { PLANET_ATMOSPHERE_OPTIONS } from '../../constants/options';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';

const ATMOSPHERE_LABELS = { none: 'None', rim: 'Rim', haze: 'Haze', bulb: 'Bulb' };

export function PlanetControls() {
  const atmosphere = useInstrumentStore((state) => state.planetAtmosphereMode);
  const blackBackground = useInstrumentStore((state) => state.planetBlackBackground);
  const spin = useInstrumentStore((state) => state.planetSpinRpm);
  const setAtmosphere = useInstrumentStore((state) => state.setPlanetAtmosphereMode);
  const setBlackBackground = useInstrumentStore((state) => state.setPlanetBlackBackground);
  const setSpin = useInstrumentStore((state) => state.setPlanetSpinRpm);

  return (
    <>
      <Switch
        label="Black background"
        checked={blackBackground}
        onChange={setBlackBackground}
      />
      <ControlFieldRow label="Atmosphere">
        <Select
          ariaLabel="Planet atmosphere"
          options={PLANET_ATMOSPHERE_OPTIONS.map((value) => ({ value, label: ATMOSPHERE_LABELS[value] }))}
          value={atmosphere}
          onChange={setAtmosphere}
        />
      </ControlFieldRow>
      <ControlRow>
        <span>Spin</span>
        <Slider
          aria-label="Planet spin"
          min={MIN_PLANET_SPIN_RPM}
          max={MAX_PLANET_SPIN_RPM}
          step={0.1}
          value={spin}
          valueInput={{ ariaLabel: 'Planet spin value', suffix: ' rpm', onChange: setSpin }}
        />
      </ControlRow>
    </>
  );
}
