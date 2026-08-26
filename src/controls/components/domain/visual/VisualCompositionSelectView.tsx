import type { ReactNode } from 'react';
import {
  VISUAL_COMPOSITION_RECIPES,
  type VisualCompositionId,
} from '../../../../constants/visualCompositions';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { Select } from '../../ui/select/Select';

const compositionOptions = VISUAL_COMPOSITION_RECIPES.map((recipe) => ({
  label: recipe.label,
  value: recipe.id,
}));

export function VisualCompositionSelectView({
  label,
  value,
  onChange,
}: {
  label: ReactNode;
  value: VisualCompositionId;
  onChange: (compositionId: VisualCompositionId) => void;
}) {
  return (
    <ControlFieldRow label={label}>
      <Select
        ariaLabel="Composition"
        options={compositionOptions}
        value={value}
        onChange={onChange}
      />
    </ControlFieldRow>
  );
}
