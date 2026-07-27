import type {
  VolumeRandomizerLockSection,
} from '../../state/useVolumeRandomizerStore';
import { ControlLockLabelView } from '../components/domain/randomizer/ControlLockLabel';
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
