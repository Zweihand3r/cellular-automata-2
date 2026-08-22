import type { ShadingMode } from '../../../../constants/visualPresets';
import type { VolumeColorMode } from '../../../../state/volume/volumeTypes';
import type { SelectOption } from '../../ui/select/Select';

export const SHADING_MODE_OPTIONS = [
  { value: 'mono', label: 'Mono' },
  { value: 'age', label: 'Age' },
  { value: 'lifecycle', label: 'Lifecycle' },
  { value: 'decay', label: 'Trails' },
  { value: 'refractory', label: 'Refractory' },
] as const satisfies readonly SelectOption<ShadingMode>[];

export const VOLUME_SHADING_MODE_OPTIONS = [
  { label: 'Mono', value: 'mono' },
  { label: 'Age', value: 'age' },
  { label: 'Lifecycle', value: 'lifecycle' },
  { label: 'Refractory', value: 'refractory' },
] as const satisfies readonly SelectOption<VolumeColorMode>[];
