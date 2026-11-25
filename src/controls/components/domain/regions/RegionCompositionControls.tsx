import type { ReactNode } from 'react';
import {
  getVisualCompositionId,
  getVisualCompositionRecipe,
  VISUAL_COMPOSITION_RECIPES,
  type VisualCompositionId,
} from '../../../../constants/visualCompositions';
import type {
  RegionBComposition,
  VisualLayers,
} from '../../../../constants/visualLayers';
import { ControlSummary } from '../../layout/ControlSummary';
import { Select } from '../../ui/select/Select';
import { ControlLockLabelView } from '../randomizer/ControlLockLabel';
import './RegionRuleControls.css';

type CompositionOption<TValue extends string> = {
  label: string;
  value: TValue;
};

type RegionBCompositionValue = 'region-a' | VisualCompositionId;

const compositionOptions: CompositionOption<VisualCompositionId>[] =
  VISUAL_COMPOSITION_RECIPES.map((recipe) => ({
    label: recipe.label,
    value: recipe.id,
  }));

const regionBCompositionOptions: CompositionOption<RegionBCompositionValue>[] = [
  { label: 'Same as A', value: 'region-a' },
  ...compositionOptions,
];

export type RegionACompositionControlsProps = {
  label: ReactNode;
  lockControl: ReactNode;
  visualLayers: VisualLayers;
  onSelect: (compositionId: VisualCompositionId) => void;
};

// The same composition the Visual section edits, repeated beside Region B's.
export function RegionACompositionControls({
  label,
  lockControl,
  visualLayers,
  onSelect,
}: RegionACompositionControlsProps) {
  return (
    <RegionCompositionRow
      accessibleName="Region A composition"
      label={label}
      lockControl={lockControl}
      options={compositionOptions}
      value={getVisualCompositionId(visualLayers)}
      onChange={onSelect}
    />
  );
}

export type RegionBCompositionControlsProps = {
  composition: RegionBComposition;
  label: ReactNode;
  lockControl: ReactNode;
  onChange: (composition: RegionBComposition) => void;
};

// Picks only Region B's layers: trail onset, lengths, and loops stay shared.
export function RegionBCompositionControls({
  composition,
  label,
  lockControl,
  onChange,
}: RegionBCompositionControlsProps) {
  return (
    <RegionCompositionRow<RegionBCompositionValue>
      accessibleName="Region B composition"
      label={label}
      lockControl={lockControl}
      options={regionBCompositionOptions}
      value={composition.matchesRegionA
        ? 'region-a'
        : getVisualCompositionId(composition.visualLayers)}
      onChange={(nextValue) => {
        onChange(nextValue === 'region-a'
          // Keep Region B's own layers so switching back restores them.
          ? { ...composition, matchesRegionA: true }
          : {
              matchesRegionA: false,
              visualLayers: {
                ...getVisualCompositionRecipe(nextValue).visualLayers,
              },
            });
      }}
    />
  );
}

function RegionCompositionRow<TValue extends string>({
  accessibleName,
  label,
  lockControl,
  options,
  value,
  onChange,
}: {
  accessibleName: string;
  label: ReactNode;
  lockControl: ReactNode;
  options: CompositionOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
}) {
  return (
    <ControlSummary
      className="regions-rule-row"
      title={(
        <ControlLockLabelView label={label} lockControl={lockControl} />
      )}
    >
      <div className="regions-rule-actions">
        <Select<TValue>
          ariaLabel={accessibleName}
          className="regions-rule-preset-select"
          options={options}
          value={value}
          onChange={onChange}
        />
      </div>
    </ControlSummary>
  );
}
