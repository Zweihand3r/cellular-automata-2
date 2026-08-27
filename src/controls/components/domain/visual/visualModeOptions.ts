import type { VolumeColorMode } from '../../../../state/volume/volumeTypes';
import type { SelectOption } from '../../ui/select/Select';

export const VOLUME_SHADING_MODE_OPTIONS = [
  { label: 'Mono', value: 'mono' },
  { label: 'Age', value: 'age' },
  { label: 'Lifecycle', value: 'lifecycle' },
  { label: 'Refractory', value: 'refractory' },
] as const satisfies readonly SelectOption<VolumeColorMode>[];
