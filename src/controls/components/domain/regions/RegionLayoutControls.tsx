import type { ReactNode } from 'react';
import type {
  RuleSplitLayout,
  RuleSplitSelector,
} from '../../../../simulation/rules/ruleSplit';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { Select } from '../../ui/select/Select';
import { Switch } from '../../ui/Switch';
import { ControlLockLabelView } from '../randomizer/ControlLockLabel';
import { AnalyticRegionGeometryActions } from './AnalyticRegionGeometryActions';
import type { AnalyticRegionGridDimensions } from './analyticRegionGeometry';
import {
  AreaRegionControls,
  BandRegionControls,
  LineRegionControls,
  WaveRegionControls,
} from './RegionGeometricLayoutControls';
import {
  CracksRegionControls,
  ClusteredNoiseRegionControls,
  MarbleRegionControls,
  RingsRegionControls,
  SpiralRegionControls,
  SpokesRegionControls,
} from './RegionPatternLayoutControls';
import {
  createRegionSelectorForLayout,
  REGION_LAYOUT_OPTIONS,
} from './regionLayoutOptions';

export type RegionLayoutControlsProps = {
  dimensions: AnalyticRegionGridDimensions;
  lockControl: ReactNode;
  selector: RuleSplitSelector;
  onChange: (selector: RuleSplitSelector) => void;
};

export function RegionLayoutControls({
  dimensions,
  lockControl,
  selector,
  onChange,
}: RegionLayoutControlsProps) {
  return (
    <>
      <ControlFieldRow
        label={(
          <ControlLockLabelView
            label="Region layout"
            lockControl={lockControl}
          />
        )}
      >
        <Select<RuleSplitLayout>
          ariaLabel="Region layout"
          options={REGION_LAYOUT_OPTIONS}
          value={selector.layout}
          onChange={(layout) => {
            onChange(createRegionSelectorForLayout(selector, layout));
          }}
        />
      </ControlFieldRow>

      <AnalyticRegionGeometryActions
        dimensions={dimensions}
        selector={selector}
        onChange={onChange}
      />

      <SelectedLayoutControls selector={selector} onChange={onChange} />

      <Switch
        checked={selector.inverted}
        label="Invert regions"
        onChange={(inverted) => onChange({ ...selector, inverted })}
      />
    </>
  );
}

function SelectedLayoutControls({
  selector,
  onChange,
}: {
  selector: RuleSplitSelector;
  onChange: (selector: RuleSplitSelector) => void;
}) {
  switch (selector.layout) {
    case 'line':
      return <LineRegionControls selector={selector} onChange={onChange} />;
    case 'band':
      return <BandRegionControls selector={selector} onChange={onChange} />;
    case 'wave':
      return <WaveRegionControls selector={selector} onChange={onChange} />;
    case 'ellipse':
    case 'rectangle':
    case 'diamond':
      return <AreaRegionControls selector={selector} onChange={onChange} />;
    case 'rings':
      return <RingsRegionControls selector={selector} onChange={onChange} />;
    case 'spokes':
      return <SpokesRegionControls selector={selector} onChange={onChange} />;
    case 'spiral':
      return <SpiralRegionControls selector={selector} onChange={onChange} />;
    case 'clustered-noise':
      return (
        <ClusteredNoiseRegionControls
          selector={selector}
          onChange={onChange}
        />
      );
    case 'marble':
      return <MarbleRegionControls selector={selector} onChange={onChange} />;
    case 'cracks':
      return <CracksRegionControls selector={selector} onChange={onChange} />;
  }
}
