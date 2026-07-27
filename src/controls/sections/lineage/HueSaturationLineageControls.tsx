import { useId } from 'react';
import {
  HUE_SATURATION_HUE_BAND_COUNT,
  HUE_SATURATION_SATURATION_LEVEL_COUNT,
} from '../../../simulation/lineageEncoding';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { Button } from '../../components/ui/Button';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import './HueSaturationLineageControls.css';

export function HueSaturationLineageControls() {
  const actionDescriptionId = useId();
  const useEditableLineages = useInstrumentStore(
    (state) => state.useEditableLineages,
  );

  return (
    <div className="hue-saturation-lineage-controls">
      <ControlOverrideNote>
        Managed by the currently applied Image → Hue seed.
      </ControlOverrideNote>

      <div className="hue-saturation-lineage-summary">
        <span className="hue-saturation-lineage-title">
          Hue + saturation encoding
        </span>
        <span>
          {HUE_SATURATION_HUE_BAND_COUNT} hue bands ×{' '}
          {HUE_SATURATION_SATURATION_LEVEL_COUNT} saturation levels + neutral
        </span>
        <span>Death colors preserved · Full tint</span>
      </div>

      <div className="hue-saturation-lineage-action">
        <Button
          aria-describedby={actionDescriptionId}
          fullWidth
          onClick={useEditableLineages}
        >
          Use editable lineages
        </Button>
        <span id={actionDescriptionId}>
          Keeps cells and age · Clears image colors
        </span>
      </div>
    </div>
  );
}
