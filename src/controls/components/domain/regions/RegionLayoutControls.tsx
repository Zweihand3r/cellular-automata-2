import {
  createDefaultRuleSplitSelector,
  type RuleSplitLayout,
  type RuleSplitSelector,
} from '../../../../simulation/rules/ruleSplit';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { Select, type SelectItem } from '../../ui/select/Select';
import { Switch } from '../../ui/Switch';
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

const REGION_LAYOUT_OPTIONS: readonly SelectItem<RuleSplitLayout>[] = [
  {
    kind: 'group',
    label: 'Divisions',
    options: [
      { label: 'Line', value: 'line' },
      { label: 'Band', value: 'band' },
      { label: 'Wave', value: 'wave' },
    ],
  },
  {
    kind: 'group',
    label: 'Areas',
    options: [
      { label: 'Ellipse', value: 'ellipse' },
      { label: 'Rectangle', value: 'rectangle' },
      { label: 'Diamond', value: 'diamond' },
    ],
  },
  {
    kind: 'group',
    label: 'Repeating',
    options: [
      { label: 'Rings', value: 'rings' },
      { label: 'Spokes', value: 'spokes' },
      { label: 'Spiral', value: 'spiral' },
    ],
  },
  {
    kind: 'group',
    label: 'Organic',
    options: [
      { label: 'Clustered Noise', value: 'clustered-noise' },
      { label: 'Marble', value: 'marble' },
      { label: 'Cracks', value: 'cracks' },
    ],
  },
];

export type RegionLayoutControlsProps = {
  dimensions: AnalyticRegionGridDimensions;
  selector: RuleSplitSelector;
  onChange: (selector: RuleSplitSelector) => void;
};

export function RegionLayoutControls({
  dimensions,
  selector,
  onChange,
}: RegionLayoutControlsProps) {
  return (
    <>
      <ControlFieldRow label="Region layout">
        <Select<RuleSplitLayout>
          ariaLabel="Region layout"
          options={REGION_LAYOUT_OPTIONS}
          value={selector.layout}
          onChange={(layout) => {
            onChange(createDefaultRuleSplitSelector(
              layout,
              selector.inverted,
            ));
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
