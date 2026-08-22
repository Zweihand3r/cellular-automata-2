import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlLockLabel } from '../../components/domain/randomizer/ControlLockLabel';
import { VisualModeSelectView } from '../../components/domain/visual/VisualModeSelectView';
import { SHADING_MODE_OPTIONS } from '../../components/domain/visual/visualModeOptions';
import { visualLayersToLegacyShadingMode } from '../../../visual/visualLayerCompatibility';

export function ShadingModeSelect() {
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const shadingMode = visualLayersToLegacyShadingMode(visualLayers);
  const applyLegacyShadingMode = useInstrumentStore(
    (state) => state.applyLegacyShadingMode,
  );

  return (
    <VisualModeSelectView
      label={<ControlLockLabel label="Shading" target="composition" />}
      value={shadingMode}
      options={SHADING_MODE_OPTIONS}
      onChange={applyLegacyShadingMode}
    />
  );
}
