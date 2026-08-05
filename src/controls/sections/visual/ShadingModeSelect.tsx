import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlLockLabel } from '../../components/domain/randomizer/ControlLockLabel';
import { VisualModeSelectView } from '../../components/domain/visual/VisualModeSelectView';
import { SHADING_MODE_OPTIONS } from '../../components/domain/visual/visualModeOptions';

export function ShadingModeSelect() {
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setShadingMode = useInstrumentStore((state) => state.setShadingMode);

  return (
    <VisualModeSelectView
      label={<ControlLockLabel label="Shading" target="shadingMode" />}
      value={shadingMode}
      options={SHADING_MODE_OPTIONS}
      onChange={setShadingMode}
    />
  );
}
