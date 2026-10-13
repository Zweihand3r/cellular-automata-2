import {
  createDefaultRuleSplitSelector,
  type RuleSplitLayout,
  type RuleSplitSelector,
} from '../../../../simulation/rules/ruleSplit';
import type { SelectItem } from '../../ui/select/Select';

export function createRegionSelectorForLayout(
  selector: RuleSplitSelector,
  layout: RuleSplitLayout,
) {
  return createDefaultRuleSplitSelector(layout, selector.inverted);
}

export const REGION_LAYOUT_LABELS = {
  line: 'Line',
  band: 'Band',
  wave: 'Wave',
  ellipse: 'Ellipse',
  rectangle: 'Rectangle',
  diamond: 'Diamond',
  rings: 'Rings',
  spokes: 'Spokes',
  spiral: 'Spiral',
  'clustered-noise': 'Clustered Noise',
  marble: 'Marble',
  cracks: 'Cracks',
} as const satisfies Record<RuleSplitLayout, string>;

export const REGION_LAYOUT_OPTIONS: readonly SelectItem<RuleSplitLayout>[] = [
  {
    kind: 'group',
    label: 'Divisions',
    options: [
      { label: REGION_LAYOUT_LABELS.line, value: 'line' },
      { label: REGION_LAYOUT_LABELS.band, value: 'band' },
      { label: REGION_LAYOUT_LABELS.wave, value: 'wave' },
    ],
  },
  {
    kind: 'group',
    label: 'Areas',
    options: [
      { label: REGION_LAYOUT_LABELS.ellipse, value: 'ellipse' },
      { label: REGION_LAYOUT_LABELS.rectangle, value: 'rectangle' },
      { label: REGION_LAYOUT_LABELS.diamond, value: 'diamond' },
    ],
  },
  {
    kind: 'group',
    label: 'Repeating',
    options: [
      { label: REGION_LAYOUT_LABELS.rings, value: 'rings' },
      { label: REGION_LAYOUT_LABELS.spokes, value: 'spokes' },
      { label: REGION_LAYOUT_LABELS.spiral, value: 'spiral' },
    ],
  },
  {
    kind: 'group',
    label: 'Organic',
    options: [
      {
        label: REGION_LAYOUT_LABELS['clustered-noise'],
        value: 'clustered-noise',
      },
      { label: REGION_LAYOUT_LABELS.marble, value: 'marble' },
      { label: REGION_LAYOUT_LABELS.cracks, value: 'cracks' },
    ],
  },
];
