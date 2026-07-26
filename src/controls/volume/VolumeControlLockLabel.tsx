import type {
  VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';
import { ControlLockLabelView } from '../components/ControlLockLabel';
import { VolumeLockToggle } from './VolumeLockToggle';

export function VolumeControlLockLabel({
  label,
  target,
}: {
  label: string;
  target: VolumeRandomizerLockSection;
}) {
  return (
    <ControlLockLabelView
      label={label}
      lockControl={<VolumeLockToggle target={target} />}
    />
  );
}
